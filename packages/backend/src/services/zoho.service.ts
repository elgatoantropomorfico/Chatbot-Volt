import axios from 'axios';
import { ZOHO_TAG_CERRADO, ZOHO_TAG_PARCIAL } from '../utils/zoho-wa-name';

export interface ZohoConfig {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  accountsUrl?: string;
  apiUrl?: string;
  moduleApiName: string;
  dedupeField: string;
  fieldMapping: Record<string, string>;
  fixedValues?: Record<string, string>;
}

interface ZohoTokens {
  accessToken: string;
  expiresAt: number;
}

export interface ZohoContactHit {
  id: string;
  raw: Record<string, any>;
}

export interface ZohoTagRef {
  id: string;
  name: string;
}

// In-memory token cache per tenant (keyed by clientId)
const tokenCache = new Map<string, ZohoTokens>();
// Tag id cache per clientId+module
const tagCache = new Map<string, Map<string, ZohoTagRef>>();

export class ZohoService {
  private config: ZohoConfig;

  constructor(config: ZohoConfig) {
    this.config = {
      accountsUrl: 'https://accounts.zoho.com',
      apiUrl: 'https://www.zohoapis.com',
      ...config,
    };
  }

  private async getAccessToken(): Promise<string> {
    const now = Date.now();
    const cached = tokenCache.get(this.config.clientId);

    if (cached && cached.expiresAt > now + 60_000) {
      return cached.accessToken;
    }

    console.log('🔄 Renovando Zoho access token...');
    const response = await axios.post(
      `${this.config.accountsUrl}/oauth/v2/token`,
      null,
      {
        params: {
          refresh_token: this.config.refreshToken,
          client_id: this.config.clientId,
          client_secret: this.config.clientSecret,
          grant_type: 'refresh_token',
        },
      },
    );

    if (response.data.error) {
      throw new Error(`Zoho token error: ${response.data.error}`);
    }

    const tokens: ZohoTokens = {
      accessToken: response.data.access_token,
      expiresAt: now + (response.data.expires_in || 3600) * 1000,
    };

    tokenCache.set(this.config.clientId, tokens);
    console.log('✅ Zoho access token renovado');
    return tokens.accessToken;
  }

  private authHeaders(token: string) {
    return {
      Authorization: `Zoho-oauthtoken ${token}`,
      'Content-Type': 'application/json',
    };
  }

  /** Search all Contacts matching dedupe field (Mobile). */
  async searchContacts(phoneNumber: string): Promise<ZohoContactHit[]> {
    const accessToken = await this.getAccessToken();
    const field = this.config.dedupeField;

    try {
      const response = await axios.get(
        `${this.config.apiUrl}/crm/v2/${this.config.moduleApiName}/search`,
        {
          headers: { Authorization: `Zoho-oauthtoken ${accessToken}` },
          params: { criteria: `(${field}:equals:${phoneNumber})` },
        },
      );

      const rows = response.data?.data || [];
      return rows.map((row: any) => ({ id: String(row.id), raw: row }));
    } catch (err: any) {
      if (err.response?.status === 204 || err.response?.data?.code === 'NO_DATA') {
        return [];
      }
      throw err;
    }
  }

  /** Backward-compatible: first match only. */
  async searchContact(phoneNumber: string): Promise<any | null> {
    const hits = await this.searchContacts(phoneNumber);
    return hits[0]?.raw ?? null;
  }

  async createContact(leadData: Record<string, any>): Promise<string> {
    const accessToken = await this.getAccessToken();
    console.log('📤 Zoho CREATE payload keys:', Object.keys(leadData).join(','));

    const response = await axios.post(
      `${this.config.apiUrl}/crm/v2/${this.config.moduleApiName}`,
      { data: [leadData] },
      { headers: this.authHeaders(accessToken) },
    );

    const result = response.data?.data?.[0];
    if (result?.code === 'SUCCESS') {
      console.log(`✅ Zoho contact created: ${result.details.id}`);
      return result.details.id;
    }

    const err: any = new Error(`Zoho create failed: ${JSON.stringify(response.data)}`);
    err.response = { data: response.data };
    throw err;
  }

  async updateContact(zohoContactId: string, leadData: Record<string, any>): Promise<void> {
    const accessToken = await this.getAccessToken();
    console.log('📤 Zoho UPDATE payload keys:', Object.keys(leadData).join(','));

    const response = await axios.put(
      `${this.config.apiUrl}/crm/v2/${this.config.moduleApiName}/${zohoContactId}`,
      { data: [leadData] },
      { headers: this.authHeaders(accessToken) },
    );

    const result = response.data?.data?.[0];
    if (result?.code === 'SUCCESS') {
      console.log(`✅ Zoho contact updated: ${zohoContactId}`);
      return;
    }

    const err: any = new Error(`Zoho update failed: ${JSON.stringify(response.data)}`);
    err.response = { data: response.data };
    throw err;
  }

  async deleteContact(zohoContactId: string): Promise<void> {
    const accessToken = await this.getAccessToken();

    const response = await axios.delete(
      `${this.config.apiUrl}/crm/v2/${this.config.moduleApiName}/${zohoContactId}`,
      { headers: { Authorization: `Zoho-oauthtoken ${accessToken}` } },
    );

    const result = response.data?.data?.[0];
    if (result?.code === 'SUCCESS') {
      console.log(`🗑️ Zoho contact deleted: ${zohoContactId}`);
      return;
    }

    throw new Error(`Zoho delete failed: ${JSON.stringify(response.data)}`);
  }

  // ── Notes (CRM v2 — mismo scope que Contacts; v8 dispara OAUTH_SCOPE_MISMATCH) ──

  async createNote(params: {
    zohoContactId: string;
    title: string;
    content: string;
  }): Promise<string> {
    const accessToken = await this.getAccessToken();
    const module = this.config.moduleApiName || 'Contacts';

    const response = await axios.post(
      `${this.config.apiUrl}/crm/v2/Notes`,
      {
        data: [
          {
            Note_Title: params.title,
            Note_Content: params.content,
            Parent_Id: params.zohoContactId,
            se_module: module,
          },
        ],
      },
      { headers: this.authHeaders(accessToken) },
    );

    const result = response.data?.data?.[0];
    if (result?.code === 'SUCCESS' && result?.details?.id) {
      return String(result.details.id);
    }
    throw new Error(`Zoho create note failed: ${JSON.stringify(response.data)}`);
  }

  async updateNote(noteId: string, params: { title?: string; content: string }): Promise<void> {
    const accessToken = await this.getAccessToken();
    const body: Record<string, any> = { Note_Content: params.content };
    if (params.title) body.Note_Title = params.title;

    const response = await axios.put(
      `${this.config.apiUrl}/crm/v2/Notes/${noteId}`,
      { data: [body] },
      { headers: this.authHeaders(accessToken) },
    );

    const result = response.data?.data?.[0];
    if (result?.code === 'SUCCESS') return;
    throw new Error(`Zoho update note failed: ${JSON.stringify(response.data)}`);
  }

  // ── Tags (CRM v2 por nombre — sin settings/tags de v8) ───────────

  /**
   * Nombres fijos acordados con IUDI. No consulta settings (evita scope mismatch).
   * Si la etiqueta no existe en Zoho, add_tags fallará con mensaje claro.
   */
  resolveChatbotTags(): { parcial: ZohoTagRef; cerrado: ZohoTagRef } {
    return {
      parcial: { id: ZOHO_TAG_PARCIAL, name: ZOHO_TAG_PARCIAL },
      cerrado: { id: ZOHO_TAG_CERRADO, name: ZOHO_TAG_CERRADO },
    };
  }

  async addTagsToContact(zohoContactId: string, tagNames: string[]): Promise<void> {
    if (!tagNames.length) return;
    const accessToken = await this.getAccessToken();
    const module = this.config.moduleApiName || 'Contacts';
    const names = tagNames.join(',');

    const response = await axios.post(
      `${this.config.apiUrl}/crm/v2/${module}/${zohoContactId}/actions/add_tags`,
      null,
      {
        headers: { Authorization: `Zoho-oauthtoken ${accessToken}` },
        params: { tag_names: names },
      },
    );

    const row = response.data?.data?.[0];
    if (row?.code && row.code !== 'SUCCESS' && row.status === 'error') {
      throw new Error(`Zoho add_tags failed: ${JSON.stringify(response.data)}`);
    }
  }

  async removeTagsFromContact(zohoContactId: string, tagNames: string[]): Promise<void> {
    if (!tagNames.length) return;
    const accessToken = await this.getAccessToken();
    const module = this.config.moduleApiName || 'Contacts';
    const names = tagNames.join(',');

    const response = await axios.post(
      `${this.config.apiUrl}/crm/v2/${module}/${zohoContactId}/actions/remove_tags`,
      null,
      {
        headers: { Authorization: `Zoho-oauthtoken ${accessToken}` },
        params: { tag_names: names },
      },
    );

    const row = response.data?.data?.[0];
    if (row?.code && row.code !== 'SUCCESS' && row.status === 'error') {
      throw new Error(`Zoho remove_tags failed: ${JSON.stringify(response.data)}`);
    }
  }

  /** Parse Zoho error payload for duplicate / invalid id recovery. */
  static extractRecordIdFromError(err: any): string | null {
    const data = err?.response?.data?.data?.[0] || err?.response?.data;
    const id = data?.details?.id;
    if (id) return String(id);
    // Fallback: parse from Error message JSON
    const m = String(err?.message || '').match(/"id"\s*:\s*"(\d+)"/);
    return m?.[1] || null;
  }

  static isDuplicateDataError(err: any): boolean {
    const code = err?.response?.data?.data?.[0]?.code || err?.response?.data?.code;
    if (code === 'DUPLICATE_DATA') return true;
    return /DUPLICATE_DATA/.test(String(err?.message || ''));
  }

  static isInvalidIdError(err: any): boolean {
    const msg = String(err?.response?.data?.data?.[0]?.message || err?.message || '');
    const code = err?.response?.data?.data?.[0]?.code;
    if (code === 'INVALID_DATA' && /id given seems to be invalid/i.test(msg)) return true;
    return /id given seems to be invalid/i.test(String(err?.message || ''));
  }

  /** Test helper — clear caches between unit tests. */
  static clearCaches() {
    tokenCache.clear();
    tagCache.clear();
  }
}
