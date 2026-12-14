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

    throw new Error(`Zoho create failed: ${JSON.stringify(response.data)}`);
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

    throw new Error(`Zoho update failed: ${JSON.stringify(response.data)}`);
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

  // ── Notes (CRM v8) ──────────────────────────────────────────────

  async createNote(params: {
    zohoContactId: string;
    title: string;
    content: string;
  }): Promise<string> {
    const accessToken = await this.getAccessToken();
    const module = this.config.moduleApiName || 'Contacts';

    const response = await axios.post(
      `${this.config.apiUrl}/crm/v8/Notes`,
      {
        data: [
          {
            Note_Title: params.title,
            Note_Content: params.content,
            Parent_Id: {
              module: { api_name: module },
              id: params.zohoContactId,
            },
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
      `${this.config.apiUrl}/crm/v8/Notes/${noteId}`,
      { data: [body] },
      { headers: this.authHeaders(accessToken) },
    );

    const result = response.data?.data?.[0];
    if (result?.code === 'SUCCESS') return;
    throw new Error(`Zoho update note failed: ${JSON.stringify(response.data)}`);
  }

  // ── Tags (CRM v8) ───────────────────────────────────────────────

  async listContactTags(): Promise<ZohoTagRef[]> {
    const cacheKey = `${this.config.clientId}:${this.config.moduleApiName}`;
    const cached = tagCache.get(cacheKey);
    if (cached) return Array.from(cached.values());

    const accessToken = await this.getAccessToken();
    const response = await axios.get(`${this.config.apiUrl}/crm/v8/settings/tags`, {
      headers: { Authorization: `Zoho-oauthtoken ${accessToken}` },
      params: { module: this.config.moduleApiName || 'Contacts' },
    });

    const rows = response.data?.tags || response.data?.data || [];
    const map = new Map<string, ZohoTagRef>();
    for (const row of rows) {
      const name = String(row.name || row.Name || '');
      const id = String(row.id || row.Id || '');
      if (name && id) map.set(name, { id, name });
    }
    tagCache.set(cacheKey, map);
    return Array.from(map.values());
  }

  /**
   * Resolve Chatbot_Parcial / Chatbot_Cerrado by exact name.
   * Does not create tags — throws TAGS_MISSING if either is absent.
   */
  async resolveChatbotTags(): Promise<{ parcial: ZohoTagRef; cerrado: ZohoTagRef }> {
    const tags = await this.listContactTags();
    const byName = new Map(tags.map((t) => [t.name, t]));
    const parcial = byName.get(ZOHO_TAG_PARCIAL);
    const cerrado = byName.get(ZOHO_TAG_CERRADO);
    if (!parcial || !cerrado) {
      const missing = [!parcial && ZOHO_TAG_PARCIAL, !cerrado && ZOHO_TAG_CERRADO]
        .filter(Boolean)
        .join(', ');
      const err = new Error(`Zoho tags missing in Contacts: ${missing}`);
      (err as any).code = 'TAGS_MISSING';
      throw err;
    }
    return { parcial, cerrado };
  }

  async addTagsToContact(zohoContactId: string, tagIds: string[]): Promise<void> {
    if (!tagIds.length) return;
    const accessToken = await this.getAccessToken();
    const module = this.config.moduleApiName || 'Contacts';

    const response = await axios.post(
      `${this.config.apiUrl}/crm/v8/${module}/${zohoContactId}/actions/add_tags`,
      { tags: tagIds.map((id) => ({ id })) },
      { headers: this.authHeaders(accessToken) },
    );

    const ok =
      response.data?.data?.[0]?.code === 'SUCCESS' ||
      response.status === 200 ||
      response.data?.code === 'SUCCESS';
    if (!ok && response.data?.data?.[0]?.status === 'error') {
      throw new Error(`Zoho add_tags failed: ${JSON.stringify(response.data)}`);
    }
  }

  async removeTagsFromContact(zohoContactId: string, tagIds: string[]): Promise<void> {
    if (!tagIds.length) return;
    const accessToken = await this.getAccessToken();
    const module = this.config.moduleApiName || 'Contacts';

    const response = await axios.post(
      `${this.config.apiUrl}/crm/v8/${module}/${zohoContactId}/actions/remove_tags`,
      { tags: tagIds.map((id) => ({ id })) },
      { headers: this.authHeaders(accessToken) },
    );

    const ok =
      response.data?.data?.[0]?.code === 'SUCCESS' ||
      response.status === 200 ||
      response.data?.code === 'SUCCESS';
    if (!ok && response.data?.data?.[0]?.status === 'error') {
      throw new Error(`Zoho remove_tags failed: ${JSON.stringify(response.data)}`);
    }
  }

  /** Test helper — clear caches between unit tests. */
  static clearCaches() {
    tokenCache.clear();
    tagCache.clear();
  }
}
