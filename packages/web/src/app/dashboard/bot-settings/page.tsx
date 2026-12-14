'use client';

import { useState, useEffect, useMemo } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useBookingFlags } from '@/context/BookingFlagsContext';
import {
  Save, Building2, MapPin, Clock, Phone, Package, Truck,
  Tag, Shield, HelpCircle, Sparkles, Bot, Brain, ShieldCheck, PhoneForwarded, Plus, Trash2,
  WandSparkles, Loader2, X, GitBranch, RefreshCw, Globe2,
} from 'lucide-react';

interface PromptBuilder {
  business: { name: string; industry: string; description: string; tone: string };
  location: { type: string; address: string; city: string; province: string; country: string; zone: string; notes: string };
  hours: { schedule: string; holidays: string; notes: string };
  contact: { phone: string; email: string; website: string; instagram: string; facebook: string; other: string };
  products: { catalog: string; description: string; categories: string; priceRange: string; notes: string };
  shipping: { methods: string; zones: string; costs: string; paymentMethods: string; notes: string };
  promotions: { active: string; conditions: string; validUntil: string };
  policies: { returns: string; warranty: string; exchanges: string; notes: string };
  faq: { question: string; answer: string }[];
  personality: { greeting: string; farewell: string; style: string; restrictions: string; language: string };
}

const defaultPB: PromptBuilder = {
  business: { name: '', industry: '', description: '', tone: '' },
  location: { type: '', address: '', city: '', province: '', country: '', zone: '', notes: '' },
  hours: { schedule: '', holidays: '', notes: '' },
  contact: { phone: '', email: '', website: '', instagram: '', facebook: '', other: '' },
  products: { catalog: '', description: '', categories: '', priceRange: '', notes: '' },
  shipping: { methods: '', zones: '', costs: '', paymentMethods: '', notes: '' },
  promotions: { active: '', conditions: '', validUntil: '' },
  policies: { returns: '', warranty: '', exchanges: '', notes: '' },
  faq: [],
  personality: { greeting: '', farewell: '', style: '', restrictions: '', language: '' },
};

const LOCATION_TYPES = [
  'Local comercial', 'Salón', 'Oficina', 'Showroom', 'Depósito', 'Fábrica',
  'Restaurante / Bar', 'Consultorio', 'Estudio', 'Coworking', 'Virtual / Solo online', 'Otro',
];

const TONE_OPTIONS = [
  'Formal y profesional', 'Amigable y cercano', 'Casual y relajado',
  'Técnico y preciso', 'Divertido y creativo', 'Corporativo',
];

type TabId = 'business' | 'location' | 'hours' | 'contact' | 'products' | 'shipping' | 'promotions' | 'policies' | 'faq' | 'personality' | 'flow' | 'engine' | 'guardrails' | 'handoff' | 'websync';

const TABS: { id: TabId; label: string; icon: any; group: string }[] = [
  { id: 'business', label: 'Negocio', icon: Building2, group: 'Contexto del Negocio' },
  { id: 'location', label: 'Ubicación', icon: MapPin, group: 'Contexto del Negocio' },
  { id: 'hours', label: 'Horarios', icon: Clock, group: 'Contexto del Negocio' },
  { id: 'contact', label: 'Contacto', icon: Phone, group: 'Contexto del Negocio' },
  { id: 'products', label: 'Productos', icon: Package, group: 'Contexto del Negocio' },
  { id: 'shipping', label: 'Envíos y Pagos', icon: Truck, group: 'Contexto del Negocio' },
  { id: 'promotions', label: 'Promociones', icon: Tag, group: 'Contexto del Negocio' },
  { id: 'policies', label: 'Políticas', icon: Shield, group: 'Contexto del Negocio' },
  { id: 'faq', label: 'FAQ', icon: HelpCircle, group: 'Contexto del Negocio' },
  { id: 'personality', label: 'Personalidad', icon: Sparkles, group: 'Contexto del Negocio' },
  { id: 'flow', label: 'Flujo', icon: GitBranch, group: 'Contexto del Negocio' },
  { id: 'engine', label: 'Motor IA', icon: Brain, group: 'Configuración Técnica' },
  { id: 'guardrails', label: 'Guardrails', icon: ShieldCheck, group: 'Configuración Técnica' },
  { id: 'handoff', label: 'Derivación', icon: PhoneForwarded, group: 'Configuración Técnica' },
  { id: 'websync', label: 'Sincronización', icon: Globe2, group: 'Configuración Técnica' },
];

const HIDDEN_WHEN_CATALOG_V2: TabId[] = ['products', 'shipping', 'promotions', 'policies'];
/** Same e-commerce skeleton — hide when academic catalog comes from web sync (IUDI). */
const HIDDEN_WHEN_WEB_SYNC: TabId[] = ['products', 'shipping', 'promotions', 'policies'];

export default function BotSettingsPage() {
  const { user, isSuperAdmin, isTenantAdmin } = useAuth();
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tenants, setTenants] = useState<any[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState('');
  const [activeTab, setActiveTab] = useState<TabId>('business');
  const [isMobile, setIsMobile] = useState(false);
  const [generatingField, setGeneratingField] = useState<string | null>(null);
  const [flowPreview, setFlowPreview] = useState<any>(null);
  const [hasPilot, setHasPilot] = useState(false);
  const [webSyncStatus, setWebSyncStatus] = useState<any>(null);
  const [webSyncRuns, setWebSyncRuns] = useState<any[]>([]);
  const [webSyncLoading, setWebSyncLoading] = useState(false);
  const [webSyncRunning, setWebSyncRunning] = useState(false);
  const [webSyncMsg, setWebSyncMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [expandedRunId, setExpandedRunId] = useState<string | null>(null);
  const { ready: bookingFlagsReady, catalogConfigV2: catalogV2 } = useBookingFlags();

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const pb: PromptBuilder = {
    ...defaultPB,
    ...(settings?.promptBuilderJson || {}),
    products: { ...defaultPB.products, ...(settings?.promptBuilderJson?.products || {}) },
  };

  function updatePB(section: keyof PromptBuilder, value: any) {
    const updated = { ...pb, [section]: value };
    setSettings((prev: any) => ({ ...prev, promptBuilderJson: updated }));
  }

  function updatePBField(section: keyof PromptBuilder, field: string, value: any) {
    const current = (pb as any)[section] || {};
    updatePB(section, { ...current, [field]: value });
  }

  useEffect(() => {
    if (isSuperAdmin) {
      loadTenants();
    } else if (user?.tenantId) {
      setSelectedTenantId(user.tenantId);
      loadSettings(user.tenantId);
    }
  }, [user]);

  async function loadTenants() {
    try {
      const data = await api.getTenants();
      setTenants(data.tenants);
      if (data.tenants.length > 0) {
        setSelectedTenantId(data.tenants[0].id);
        await loadSettings(data.tenants[0].id);
      }
    } catch (err) { console.error(err); }
  }

  async function loadSettings(tenantId: string) {
    setLoading(true);
    try {
      const [data, integrationsRes] = await Promise.all([
        api.getBotSettings(tenantId),
        api.getIntegrations().catch(() => ({ integrations: [] })),
      ]);
      setSettings(data.settings);
      const pilot = integrationsRes.integrations?.find((i: any) => i.type === 'pilot_crm' && i.status === 'active');
      setHasPilot(!!pilot);
      try {
        const preview = await api.getFlowPreview(tenantId);
        setFlowPreview(preview);
      } catch {
        setFlowPreview(null);
      }
      // Prefetch web sync so we can hide Productos/Envíos when the catalog is web-backed.
      void loadWebSync(tenantId);
    } catch (err) {
      setSettings(null);
    } finally { setLoading(false); }
  }

  const webCtx = webSyncStatus?.context;
  const hideEcommerceSkeleton =
    catalogV2 || !!(webCtx?.enabled && webCtx?.webContextMarkdown);

  useEffect(() => {
    if (!bookingFlagsReady) return;
    if (hideEcommerceSkeleton && HIDDEN_WHEN_CATALOG_V2.includes(activeTab)) {
      setActiveTab('business');
    }
  }, [bookingFlagsReady, hideEcommerceSkeleton, activeTab]);

  async function loadWebSync(tenantId: string) {
    if (!tenantId) return;
    setWebSyncLoading(true);
    setWebSyncMsg(null);
    try {
      const [status, runsRes] = await Promise.all([
        api.getWebSyncStatus(tenantId),
        api.getWebSyncRuns(tenantId, 40),
      ]);
      setWebSyncStatus(status);
      setWebSyncRuns(runsRes.runs || []);
    } catch (err: any) {
      setWebSyncStatus(null);
      setWebSyncRuns([]);
      setWebSyncMsg({ type: 'err', text: err.message || 'No se pudo cargar el estado de sync' });
    } finally {
      setWebSyncLoading(false);
    }
  }

  useEffect(() => {
    if (activeTab === 'websync' && selectedTenantId) {
      loadWebSync(selectedTenantId);
    }
  }, [activeTab, selectedTenantId]);

  async function handleEnableWebSync() {
    if (!selectedTenantId) return;
    setWebSyncRunning(true);
    setWebSyncMsg(null);
    try {
      await api.enableWebSync(selectedTenantId, { enabled: true });
      await loadWebSync(selectedTenantId);
      setWebSyncMsg({ type: 'ok', text: 'Sync web habilitado. Podés actualizar ahora.' });
    } catch (err: any) {
      setWebSyncMsg({ type: 'err', text: err.message || 'Error al habilitar' });
    } finally {
      setWebSyncRunning(false);
    }
  }

  async function handleRunWebSync() {
    if (!selectedTenantId) return;
    setWebSyncRunning(true);
    setWebSyncMsg(null);
    try {
      const res = await api.runWebSync(selectedTenantId);
      await loadWebSync(selectedTenantId);
      if (res.skipped) {
        setWebSyncMsg({ type: 'err', text: res.reason || 'Sync omitido' });
      } else if (res.run?.status === 'failed') {
        setWebSyncMsg({ type: 'err', text: res.run.errorSummary || res.error || 'Sync falló' });
      } else if (res.unchanged || res.run?.status === 'skipped_no_changes') {
        setWebSyncMsg({ type: 'ok', text: 'Sin cambios respecto a la última captura.' });
      } else if (res.run?.status === 'partial') {
        setWebSyncMsg({ type: 'ok', text: 'Sync parcial: algunas páginas fallaron. Revisá el historial.' });
      } else {
        setWebSyncMsg({ type: 'ok', text: 'Contexto web actualizado.' });
      }
    } catch (err: any) {
      setWebSyncMsg({ type: 'err', text: err.message || 'Error al sincronizar' });
    } finally {
      setWebSyncRunning(false);
    }
  }

  function formatSyncDate(value?: string | Date | null) {
    if (!value) return 'Nunca';
    try {
      return new Date(value).toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires' });
    } catch {
      return String(value);
    }
  }

  function syncStatusLabel(status?: string | null) {
    switch (status) {
      case 'success': return 'OK';
      case 'partial': return 'Parcial';
      case 'failed': return 'Error';
      case 'skipped_no_changes': return 'Sin cambios';
      case 'running': return 'En curso';
      default: return status || 'Sin sync';
    }
  }

  function triggerLabel(t?: string | null) {
    if (t === 'cron') return 'Cron';
    if (t === 'manual') return 'Manual';
    if (t === 'system') return 'Sistema';
    return t || '—';
  }

  async function handleSave() {
    if (!selectedTenantId || !settings) return;
    setSaving(true);
    try {
      await api.updateBotSettings(selectedTenantId, {
        systemPrompt: settings.systemPrompt,
        model: settings.model,
        temperature: settings.temperature,
        maxContextMessages: settings.maxContextMessages,
        handoffEnabled: settings.handoffEnabled,
        handoffPhoneE164: settings.handoffPhoneE164,
        handoffMessageTemplate: settings.handoffMessageTemplate,
        handoffWaMeTemplate: settings.handoffWaMeTemplate,
        handoffTriggersJson: settings.handoffTriggersJson,
        guardrailsJson: settings.guardrailsJson,
        promptBuilderJson: settings.promptBuilderJson || defaultPB,
      });
      alert('Configuración guardada');
    } catch (err: any) { alert(err.message); }
    finally { setSaving(false); }
  }

  function updateField(field: string, value: any) {
    setSettings((prev: any) => ({ ...prev, [field]: value }));
  }

  if (!isSuperAdmin && !isTenantAdmin) return <p style={{ color: 'var(--color-text-muted)' }}>Acceso denegado</p>;

  const inputStyle: React.CSSProperties = { width: '100%', padding: '10px 14px', background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', color: 'var(--color-text)', fontSize: '14px', outline: 'none', transition: 'all 0.15s' };
  const labelStyle: React.CSSProperties = { display: 'block', fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '6px', fontWeight: 600, letterSpacing: '0.01em' };
  const textareaStyle: React.CSSProperties = { ...inputStyle, resize: 'vertical', minHeight: '100px', lineHeight: '1.5' };
  const hintStyle: React.CSSProperties = { fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '4px', lineHeight: 1.4 };
  const fieldGap: React.CSSProperties = { marginBottom: '16px' };

  function sectionHasContent(section: keyof PromptBuilder): boolean {
    const val = pb[section];
    if (Array.isArray(val)) return val.length > 0;
    if (typeof val === 'object' && val) return Object.values(val).some((v) => v && String(v).trim() !== '');
    return false;
  }

  async function handleGenerate(section: string, field: string) {
    if (!selectedTenantId || generatingField) return;
    const key = `${section}.${field}`;
    setGeneratingField(key);
    try {
      const currentValue = (pb as any)[section]?.[field] || '';
      const { generated } = await api.generateField(selectedTenantId, {
        section,
        field,
        currentValue: currentValue || undefined,
        promptBuilderJson: pb,
      });
      if (generated) {
        updatePBField(section as keyof PromptBuilder, field, generated);
      }
    } catch (err: any) {
      alert(err.message || 'Error al generar con IA');
    } finally {
      setGeneratingField(null);
    }
  }

  function AIButton({ section, field }: { section: string; field: string }) {
    const key = `${section}.${field}`;
    const isGenerating = generatingField === key;
    return (
      <button
        type="button"
        onClick={(e) => { e.preventDefault(); handleGenerate(section, field); }}
        disabled={isGenerating || !!generatingField}
        title="Generar con IA"
        className="volt-btn-ai"
        style={{
          background: isGenerating ? 'var(--color-primary-light)' : undefined,
          opacity: generatingField && !isGenerating ? 0.4 : 1,
        }}
      >
        {isGenerating ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <WandSparkles size={13} />}
        {isGenerating ? 'Generando...' : 'IA'}
      </button>
    );
  }

  function renderContent(tabId: TabId = activeTab) {
    if (loading) return <p className="volt-empty">Cargando...</p>;
    if (!settings && tabId !== 'websync') {
      return <div className="volt-empty"><Bot size={32} /><p>No hay configuración para este tenant</p></div>;
    }

    switch (tabId) {
      case 'business':
        return (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>Negocio</h3>
            <p style={{ ...hintStyle, marginBottom: '20px' }}>Información general de tu negocio. El bot usará esto como contexto base.</p>
            <div style={fieldGap}>
              <label style={labelStyle}>Nombre del negocio</label>
              <input value={pb.business.name} onChange={(e) => updatePBField('business', 'name', e.target.value)} placeholder="Ej: Veo Veo Librería" style={inputStyle} />
            </div>
            <div style={fieldGap}>
              <label style={labelStyle}>Rubro / Industria</label>
              <input value={pb.business.industry} onChange={(e) => updatePBField('business', 'industry', e.target.value)} placeholder="Ej: Librería, Restaurante, Veterinaria..." style={inputStyle} />
            </div>
            <div style={fieldGap}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ ...labelStyle, marginBottom: 0 }}>Descripción del negocio</label>
                <AIButton section="business" field="description" />
              </div>
              <textarea value={pb.business.description} onChange={(e) => updatePBField('business', 'description', e.target.value)} placeholder="Contá brevemente qué hace tu negocio, qué lo diferencia..." rows={5} style={{ ...textareaStyle, minHeight: '120px' }} />
            </div>
            <div style={fieldGap}>
              <label style={labelStyle}>Tono de comunicación</label>
              <select value={pb.business.tone} onChange={(e) => updatePBField('business', 'tone', e.target.value)} style={inputStyle}>
                <option value="">Seleccionar...</option>
                {TONE_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
        );

      case 'location':
        return (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>Ubicación</h3>
            <p style={{ ...hintStyle, marginBottom: '20px' }}>Dónde se encuentra tu negocio. Completá solo lo que aplique.</p>
            <div style={fieldGap}>
              <label style={labelStyle}>Tipo de lugar</label>
              <select value={pb.location.type} onChange={(e) => updatePBField('location', 'type', e.target.value)} style={inputStyle}>
                <option value="">Seleccionar...</option>
                {LOCATION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', ...fieldGap }}>
              <div>
                <label style={labelStyle}>Dirección</label>
                <input value={pb.location.address} onChange={(e) => updatePBField('location', 'address', e.target.value)} placeholder="Ej: San Juan 868" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Zona / Barrio</label>
                <input value={pb.location.zone} onChange={(e) => updatePBField('location', 'zone', e.target.value)} placeholder="Ej: Centro" style={inputStyle} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', ...fieldGap }}>
              <div>
                <label style={labelStyle}>Ciudad</label>
                <input value={pb.location.city} onChange={(e) => updatePBField('location', 'city', e.target.value)} placeholder="Ej: Corrientes" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Provincia</label>
                <input value={pb.location.province} onChange={(e) => updatePBField('location', 'province', e.target.value)} placeholder="Ej: Corrientes" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>País</label>
                <input value={pb.location.country} onChange={(e) => updatePBField('location', 'country', e.target.value)} placeholder="Ej: Argentina" style={inputStyle} />
              </div>
            </div>
            <div style={fieldGap}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ ...labelStyle, marginBottom: 0 }}>Notas adicionales</label>
                <AIButton section="location" field="notes" />
              </div>
              <textarea value={pb.location.notes} onChange={(e) => updatePBField('location', 'notes', e.target.value)} placeholder="Ej: Frente a la plaza principal, a media cuadra del banco..." rows={2} style={textareaStyle} />
            </div>
          </div>
        );

      case 'hours':
        return (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>Horarios</h3>
            <p style={{ ...hintStyle, marginBottom: '20px' }}>Horarios de atención. El bot informará estos horarios cuando le pregunten.</p>
            <div style={fieldGap}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ ...labelStyle, marginBottom: 0 }}>Horarios de atención</label>
                <AIButton section="hours" field="schedule" />
              </div>
              <textarea value={pb.hours.schedule} onChange={(e) => updatePBField('hours', 'schedule', e.target.value)} placeholder={"Ej:\nLunes a Viernes: 8:00 - 12:30 / 16:30 - 20:30\nSábados: 9:00 - 13:00\nDomingos: Cerrado"} rows={6} style={{ ...textareaStyle, minHeight: '140px' }} />
              <p style={hintStyle}>Escribí los horarios como querés que el bot los comunique</p>
            </div>
            <div style={fieldGap}>
              <label style={labelStyle}>Feriados / Fechas especiales</label>
              <input value={pb.hours.holidays} onChange={(e) => updatePBField('hours', 'holidays', e.target.value)} placeholder="Ej: Cerrado feriados nacionales" style={inputStyle} />
            </div>
            <div style={fieldGap}>
              <label style={labelStyle}>Notas</label>
              <input value={pb.hours.notes} onChange={(e) => updatePBField('hours', 'notes', e.target.value)} placeholder="Ej: En verano horario reducido" style={inputStyle} />
            </div>
          </div>
        );

      case 'contact':
        return (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>Contacto</h3>
            <p style={{ ...hintStyle, marginBottom: '20px' }}>Datos de contacto para que el bot los comparta cuando sea relevante.</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', ...fieldGap }}>
              <div>
                <label style={labelStyle}>Teléfono</label>
                <input value={pb.contact.phone} onChange={(e) => updatePBField('contact', 'phone', e.target.value)} placeholder="Ej: 3794789169" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Email</label>
                <input value={pb.contact.email} onChange={(e) => updatePBField('contact', 'email', e.target.value)} placeholder="info@tunegocio.com" style={inputStyle} />
              </div>
            </div>
            <div style={fieldGap}>
              <label style={labelStyle}>Sitio web</label>
              <input value={pb.contact.website} onChange={(e) => updatePBField('contact', 'website', e.target.value)} placeholder="https://www.tunegocio.com" style={inputStyle} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', ...fieldGap }}>
              <div>
                <label style={labelStyle}>Instagram</label>
                <input value={pb.contact.instagram} onChange={(e) => updatePBField('contact', 'instagram', e.target.value)} placeholder="@tunegocio" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Facebook</label>
                <input value={pb.contact.facebook} onChange={(e) => updatePBField('contact', 'facebook', e.target.value)} placeholder="facebook.com/tunegocio" style={inputStyle} />
              </div>
            </div>
            <div style={fieldGap}>
              <label style={labelStyle}>Otro</label>
              <input value={pb.contact.other} onChange={(e) => updatePBField('contact', 'other', e.target.value)} placeholder="TikTok, LinkedIn, etc." style={inputStyle} />
            </div>
          </div>
        );

      case 'products':
        return (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>Productos / Servicios</h3>
            <p style={{ ...hintStyle, marginBottom: '20px' }}>
              {hasPilot
                ? 'Catálogo de vehículos y planes de financiación que usa el bot comercial. Editá acá sin redeploy.'
                : 'Descripción general de lo que ofrecés. Si tenés WooCommerce activo, el catálogo de compra va por ahí; este bloque es contexto para el bot.'}
            </p>
            {hasPilot && (
              <div style={fieldGap}>
                <label style={labelStyle}>Catálogo de vehículos</label>
                <textarea
                  value={pb.products.catalog || ''}
                  onChange={(e) => updatePBField('products', 'catalog', e.target.value)}
                  placeholder="Listado completo de modelos, versiones y equipamiento por marca..."
                  rows={14}
                  style={{ ...textareaStyle, minHeight: '280px', fontFamily: 'ui-monospace, monospace', fontSize: '12px' }}
                />
              </div>
            )}
            <div style={fieldGap}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ ...labelStyle, marginBottom: 0 }}>{hasPilot ? 'Resumen corto' : 'Descripción general'}</label>
                <AIButton section="products" field="description" />
              </div>
              <textarea value={pb.products.description} onChange={(e) => updatePBField('products', 'description', e.target.value)} placeholder={hasPilot ? 'Ej: Concesionaria oficial Peugeot, Citroën, Jeep y RAM en Formosa.' : 'Ej: Vendemos libros infantiles, juveniles y para adultos.'} rows={4} style={{ ...textareaStyle, minHeight: '100px' }} />
            </div>
            <div style={fieldGap}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ ...labelStyle, marginBottom: 0 }}>{hasPilot ? 'Marcas / categorías' : 'Categorías principales'}</label>
                <AIButton section="products" field="categories" />
              </div>
              <input value={pb.products.categories} onChange={(e) => updatePBField('products', 'categories', e.target.value)} placeholder={hasPilot ? 'Peugeot, Citroën, Jeep, RAM, Utilitarios' : 'Ej: Libros infantiles, Libros juveniles'} style={inputStyle} />
            </div>
            <div style={fieldGap}>
              <label style={labelStyle}>{hasPilot ? 'Planes y financiación' : 'Rango de precios'}</label>
              <textarea
                value={pb.products.priceRange}
                onChange={(e) => updatePBField('products', 'priceRange', e.target.value)}
                placeholder={hasPilot ? 'Anticipos, cuotas, planes 70/30, tasa 0% por modelo...' : 'Ej: $5.000 - $50.000'}
                rows={hasPilot ? 8 : 2}
                style={textareaStyle}
              />
            </div>
            <div style={fieldGap}>
              <label style={labelStyle}>Notas / beneficios</label>
              <textarea value={pb.products.notes} onChange={(e) => updatePBField('products', 'notes', e.target.value)} placeholder={hasPilot ? 'Tomamos usado llave por llave, hasta 84 cuotas, tasa 0%...' : 'Notas adicionales'} rows={2} style={textareaStyle} />
            </div>
          </div>
        );

      case 'flow':
        return (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>Vista previa del flujo</h3>
            <p style={{ ...hintStyle, marginBottom: '20px' }}>Pasos que sigue el bot al capturar clientes y secciones activas del prompt.</p>
            {!flowPreview ? (
              <p style={{ color: 'var(--color-text-muted)' }}>Cargando vista previa...</p>
            ) : (
              <>
                <div style={{ marginBottom: '16px', padding: '12px', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '4px' }}>Modo de captura</div>
                  <div style={{ fontWeight: 600, textTransform: 'capitalize' }}>{flowPreview.captureMode}</div>
                  {flowPreview.syncTrigger && (
                    <div style={{ fontSize: '13px', marginTop: '8px', color: 'var(--color-text-secondary)' }}>{flowPreview.syncTrigger}</div>
                  )}
                </div>
                {flowPreview.steps?.length > 0 && (
                  <div style={{ marginBottom: '16px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>Pasos del flujo</h4>
                    {flowPreview.steps.map((s: any) => (
                      <div key={s.key} style={{ display: 'flex', gap: '10px', padding: '8px 0', borderBottom: '1px solid var(--color-border)' }}>
                        <span style={{ color: 'var(--color-primary)', fontWeight: 700, minWidth: '24px' }}>{s.order}</span>
                        <span style={{ flex: 1 }}>{s.label}{s.required ? ' *' : ''}</span>
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ marginBottom: '16px' }}>
                  <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>Secciones del prompt activas</h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {(flowPreview.activePromptSections || []).map((s: string) => (
                      <span key={s} style={{ fontSize: '12px', padding: '4px 10px', background: 'var(--color-primary-light)', borderRadius: '999px' }}>{s}</span>
                    ))}
                  </div>
                </div>
                <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                  Audio WhatsApp: {flowPreview.audioTranscription ? '✓ Transcripción Groq activa' : '—'}
                  {flowPreview.hasCatalog && ' · Catálogo cargado'}
                  {flowPreview.hasFinancing && ' · Planes de financiación cargados'}
                </div>
              </>
            )}
          </div>
        );

      case 'shipping':
        return (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>Envíos y Pagos</h3>
            <p style={{ ...hintStyle, marginBottom: '20px' }}>Información sobre envíos, entregas y medios de pago aceptados.</p>
            <div style={fieldGap}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ ...labelStyle, marginBottom: 0 }}>Métodos de envío</label>
                <AIButton section="shipping" field="methods" />
              </div>
              <textarea value={pb.shipping.methods} onChange={(e) => updatePBField('shipping', 'methods', e.target.value)} placeholder="Ej: Retiro en local, Envío por OCA, Correo Argentino, Cadete zona centro" rows={4} style={{ ...textareaStyle, minHeight: '110px' }} />
            </div>
            <div style={fieldGap}>
              <label style={labelStyle}>Zonas de cobertura</label>
              <input value={pb.shipping.zones} onChange={(e) => updatePBField('shipping', 'zones', e.target.value)} placeholder="Ej: Corrientes Capital, envíos nacionales" style={inputStyle} />
            </div>
            <div style={fieldGap}>
              <label style={labelStyle}>Costos de envío</label>
              <input value={pb.shipping.costs} onChange={(e) => updatePBField('shipping', 'costs', e.target.value)} placeholder="Ej: Gratis en compras mayores a $20.000, sino $2.500" style={inputStyle} />
            </div>
            <div style={fieldGap}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ ...labelStyle, marginBottom: 0 }}>Medios de pago</label>
                <AIButton section="shipping" field="paymentMethods" />
              </div>
              <textarea value={pb.shipping.paymentMethods} onChange={(e) => updatePBField('shipping', 'paymentMethods', e.target.value)} placeholder="Ej: Efectivo, Transferencia, MercadoPago, Tarjeta de crédito (3 cuotas sin interés)" rows={4} style={{ ...textareaStyle, minHeight: '110px' }} />
            </div>
            <div style={fieldGap}>
              <label style={labelStyle}>Notas</label>
              <input value={pb.shipping.notes} onChange={(e) => updatePBField('shipping', 'notes', e.target.value)} placeholder="Ej: Entregas en el día para zona centro" style={inputStyle} />
            </div>
          </div>
        );

      case 'promotions':
        return (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>Promociones</h3>
            <p style={{ ...hintStyle, marginBottom: '20px' }}>Promociones vigentes que el bot puede comunicar.</p>
            <div style={fieldGap}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ ...labelStyle, marginBottom: 0 }}>Promociones activas</label>
                <AIButton section="promotions" field="active" />
              </div>
              <textarea value={pb.promotions.active} onChange={(e) => updatePBField('promotions', 'active', e.target.value)} placeholder={"Ej:\n- 2x1 en libros infantiles\n- 20% OFF en la segunda unidad\n- Envío gratis comprando 3 o más"} rows={7} style={{ ...textareaStyle, minHeight: '160px' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', ...fieldGap }}>
              <div>
                <label style={labelStyle}>Condiciones</label>
                <input value={pb.promotions.conditions} onChange={(e) => updatePBField('promotions', 'conditions', e.target.value)} placeholder="Ej: No acumulable con otras promos" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Válido hasta</label>
                <input type="date" value={pb.promotions.validUntil} onChange={(e) => updatePBField('promotions', 'validUntil', e.target.value)} style={inputStyle} />
              </div>
            </div>
          </div>
        );

      case 'policies':
        return (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>Políticas</h3>
            <p style={{ ...hintStyle, marginBottom: '20px' }}>Políticas de devolución, garantía y cambios.</p>
            <div style={fieldGap}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ ...labelStyle, marginBottom: 0 }}>Devoluciones</label>
                <AIButton section="policies" field="returns" />
              </div>
              <textarea value={pb.policies.returns} onChange={(e) => updatePBField('policies', 'returns', e.target.value)} placeholder="Ej: Se aceptan devoluciones dentro de los 7 días con ticket" rows={3} style={{ ...textareaStyle, minHeight: '100px' }} />
            </div>
            <div style={fieldGap}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ ...labelStyle, marginBottom: 0 }}>Cambios</label>
                <AIButton section="policies" field="exchanges" />
              </div>
              <textarea value={pb.policies.exchanges} onChange={(e) => updatePBField('policies', 'exchanges', e.target.value)} placeholder="Ej: Cambios dentro de los 30 días, producto sin uso" rows={3} style={{ ...textareaStyle, minHeight: '100px' }} />
            </div>
            <div style={fieldGap}>
              <label style={labelStyle}>Garantía</label>
              <input value={pb.policies.warranty} onChange={(e) => updatePBField('policies', 'warranty', e.target.value)} placeholder="Ej: Garantía de fábrica 6 meses" style={inputStyle} />
            </div>
            <div style={fieldGap}>
              <label style={labelStyle}>Notas</label>
              <input value={pb.policies.notes} onChange={(e) => updatePBField('policies', 'notes', e.target.value)} placeholder="Ej: No se aceptan devoluciones de libros con uso" style={inputStyle} />
            </div>
          </div>
        );

      case 'faq':
        const faqItems = pb.faq || [];
        return (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>Preguntas Frecuentes</h3>
            <p style={{ ...hintStyle, marginBottom: '20px' }}>Preguntas y respuestas predefinidas. El bot las usará como referencia.</p>
            {faqItems.map((item, idx) => (
              <div key={idx} style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', padding: '14px', marginBottom: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 600 }}>FAQ #{idx + 1}</span>
                  <button onClick={() => { const updated = faqItems.filter((_, i) => i !== idx); updatePB('faq', updated); }} style={{ background: 'none', border: 'none', color: 'var(--color-danger)', padding: '2px' }}><Trash2 size={14} /></button>
                </div>
                <div style={{ marginBottom: '8px' }}>
                  <label style={labelStyle}>Pregunta</label>
                  <input value={item.question} onChange={(e) => { const updated = [...faqItems]; updated[idx] = { ...updated[idx], question: e.target.value }; updatePB('faq', updated); }} placeholder="Ej: ¿Hacen envíos al interior?" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Respuesta</label>
                  <textarea value={item.answer} onChange={(e) => { const updated = [...faqItems]; updated[idx] = { ...updated[idx], answer: e.target.value }; updatePB('faq', updated); }} placeholder="Ej: Sí, hacemos envíos a todo el país por Correo Argentino y OCA." rows={2} style={textareaStyle} />
                </div>
              </div>
            ))}
            <button onClick={() => updatePB('faq', [...faqItems, { question: '', answer: '' }])} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', background: 'var(--color-primary-light)', color: 'var(--color-primary)', border: '1px solid var(--color-primary)', borderRadius: 'var(--radius-sm)', fontSize: '13px', fontWeight: 500 }}>
              <Plus size={14} /> Agregar pregunta
            </button>
          </div>
        );

      case 'personality':
        return (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>Personalidad</h3>
            <p style={{ ...hintStyle, marginBottom: '20px' }}>Cómo debe comportarse y comunicarse el bot.</p>
            <div style={fieldGap}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ ...labelStyle, marginBottom: 0 }}>Saludo inicial</label>
                <AIButton section="personality" field="greeting" />
              </div>
              <input value={pb.personality.greeting} onChange={(e) => updatePBField('personality', 'greeting', e.target.value)} placeholder="Ej: ¡Hola! Bienvenido/a a Veo Veo Librería. ¿En qué puedo ayudarte?" style={inputStyle} />
            </div>
            <div style={fieldGap}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ ...labelStyle, marginBottom: 0 }}>Despedida</label>
                <AIButton section="personality" field="farewell" />
              </div>
              <input value={pb.personality.farewell} onChange={(e) => updatePBField('personality', 'farewell', e.target.value)} placeholder="Ej: ¡Gracias por tu consulta! Cualquier cosa, estamos acá." style={inputStyle} />
            </div>
            <div style={fieldGap}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ ...labelStyle, marginBottom: 0 }}>Estilo de respuesta</label>
                <AIButton section="personality" field="style" />
              </div>
              <textarea value={pb.personality.style} onChange={(e) => updatePBField('personality', 'style', e.target.value)} placeholder="Ej: Respuestas cortas y directas, usa emojis, tutea al cliente" rows={4} style={{ ...textareaStyle, minHeight: '110px' }} />
            </div>
            <div style={fieldGap}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ ...labelStyle, marginBottom: 0 }}>Restricciones</label>
                <AIButton section="personality" field="restrictions" />
              </div>
              <textarea value={pb.personality.restrictions} onChange={(e) => updatePBField('personality', 'restrictions', e.target.value)} placeholder="Ej: No hablar de política, no recomendar competidores, no dar consejos médicos" rows={4} style={{ ...textareaStyle, minHeight: '110px' }} />
            </div>
            <div style={fieldGap}>
              <label style={labelStyle}>Idioma</label>
              <input value={pb.personality.language} onChange={(e) => updatePBField('personality', 'language', e.target.value)} placeholder="Ej: Español argentino" style={inputStyle} />
            </div>
          </div>
        );

      case 'engine':
        return (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>Motor IA</h3>
            <p style={{ ...hintStyle, marginBottom: '20px' }}>Configuración técnica del modelo de IA.</p>
            <div style={fieldGap}>
              <label style={labelStyle}>System Prompt base</label>
              <textarea value={settings.systemPrompt} onChange={(e) => updateField('systemPrompt', e.target.value)} rows={8} style={{ ...textareaStyle, minHeight: '180px' }} />
              <p style={hintStyle}>Este es el prompt base. El contexto del negocio (secciones de arriba) se agrega automáticamente.</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Modelo</label>
                <select value={settings.model} onChange={(e) => updateField('model', e.target.value)} style={inputStyle}>
                  <option value="gpt-4o-mini">gpt-4o-mini</option>
                  <option value="gpt-4o">gpt-4o</option>
                  <option value="gpt-4-turbo">gpt-4-turbo</option>
                  <option value="gpt-3.5-turbo">gpt-3.5-turbo</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Temperatura</label>
                <input type="number" value={settings.temperature} onChange={(e) => updateField('temperature', parseFloat(e.target.value))} min={0} max={2} step={0.1} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Contexto (msgs)</label>
                <input type="number" value={settings.maxContextMessages} onChange={(e) => updateField('maxContextMessages', parseInt(e.target.value))} min={1} max={50} style={inputStyle} />
              </div>
            </div>
          </div>
        );

      case 'guardrails':
        const DEFAULT_GENERAL_GUARDRAILS = [
          { id: 'g_context', label: 'Mantenerse en contexto', prompt: 'Respondé ÚNICAMENTE sobre temas relacionados con el negocio. Si el usuario pregunta sobre algo que no tiene que ver con el negocio, indicale amablemente que solo podés ayudarlo con consultas sobre los productos/servicios del negocio.', enabled: true },
          { id: 'g_no_invent', label: 'No inventar información', prompt: 'NUNCA inventes datos, precios, horarios, direcciones ni información que no esté explícitamente en tu contexto. Si no tenés la información, decí que no la tenés y sugerí contactar directamente al negocio.', enabled: true },
          { id: 'g_no_competitors', label: 'No hablar de competencia', prompt: 'No menciones, compares ni recomiendes productos o servicios de la competencia. Enfocate exclusivamente en lo que ofrece este negocio.', enabled: true },
          { id: 'g_tone', label: 'Mantener tono profesional', prompt: 'Mantené siempre un tono amigable, profesional y respetuoso. No uses lenguaje ofensivo, sarcástico ni inapropiado bajo ninguna circunstancia.', enabled: true },
          { id: 'g_no_personal', label: 'No dar opiniones personales', prompt: 'No des opiniones personales, recomendaciones médicas, legales ni financieras. Limitáte a la información del negocio.', enabled: true },
          { id: 'g_short', label: 'Respuestas concisas', prompt: 'Mantené las respuestas breves y al punto. Evitá textos largos innecesarios. Usá formato WhatsApp (*bold*, listas) para claridad.', enabled: true },
        ];

        const ensureGeneralGuardrails = () => {
          const current = Array.isArray(settings.guardrailsJson) ? settings.guardrailsJson : [];
          const hasGeneral = current.some((g: any) => !g.scope);
          if (!hasGeneral) {
            const updated = [...DEFAULT_GENERAL_GUARDRAILS, ...current];
            updateField('guardrailsJson', updated);
            return updated;
          }
          return current;
        };

        const allGuardrails = ensureGeneralGuardrails() as Array<{ id: string; label: string; prompt: string; enabled: boolean; scope?: string }>;
        const generalGuardrails = allGuardrails.filter(g => !g.scope);
        const wooGuardrails = allGuardrails.filter(g => g.scope === 'woocommerce');

        const renderGuardrail = (guardrail: any) => {
          const realIdx = allGuardrails.findIndex(g => g.id === guardrail.id);
          const isCustom = !guardrail.id.startsWith('g_') && guardrail.id !== 'woo_no_prices' && guardrail.id !== 'woo_no_stock' && guardrail.id !== 'woo_catalogue_only';
          return (
            <label key={guardrail.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '10px 12px', background: guardrail.enabled ? 'var(--color-primary-light)' : 'transparent', border: `1px solid ${guardrail.enabled ? 'var(--color-primary)' : 'var(--color-border)'}`, borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
              <input type="checkbox" checked={guardrail.enabled} onChange={(e) => { const updated = [...allGuardrails]; updated[realIdx] = { ...updated[realIdx], enabled: e.target.checked }; updateField('guardrailsJson', updated); }} style={{ marginTop: '2px', accentColor: 'var(--color-primary)' }} />
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: '13px', fontWeight: 500 }}>{guardrail.label}</span>
                <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '2px', lineHeight: 1.4 }}>{guardrail.prompt}</p>
              </div>
              {isCustom && (
                <button onClick={(e) => { e.preventDefault(); const updated = allGuardrails.filter(g => g.id !== guardrail.id); updateField('guardrailsJson', updated); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-danger)', padding: '2px', flexShrink: 0 }} title="Eliminar">
                  <X size={14} />
                </button>
              )}
            </label>
          );
        };

        return (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>Restricciones (Guardrails)</h3>
            <p style={{ ...hintStyle, marginBottom: '20px' }}>Reglas que el bot debe cumplir siempre. Se inyectan con máxima prioridad en cada respuesta (técnica sandwich: al inicio y al final del prompt).</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <p style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' as const, letterSpacing: '0.5px', marginBottom: '-4px' }}>🛡️ Generales <span style={{ fontWeight: 400, textTransform: 'none' as const }}>(aplican siempre en cada respuesta del bot)</span></p>
              {generalGuardrails.map(renderGuardrail)}

              {/* Add custom guardrail form */}
              <details style={{ marginTop: '4px' }}>
                <summary style={{ fontSize: '12px', color: 'var(--color-primary)', cursor: 'pointer', fontWeight: 500 }}>+ Agregar restricción personalizada</summary>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px', padding: '12px', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
                  <input id="new-guardrail-label" type="text" placeholder="Nombre (ej: No hablar de política)" style={inputStyle} />
                  <textarea id="new-guardrail-prompt" placeholder="Instrucción para el bot (ej: Bajo ninguna circunstancia hables de temas políticos, religiosos o deportivos)" style={{ ...inputStyle, minHeight: '60px', resize: 'vertical' as const }} />
                  <button onClick={() => {
                    const labelEl = document.getElementById('new-guardrail-label') as HTMLInputElement;
                    const promptEl = document.getElementById('new-guardrail-prompt') as HTMLTextAreaElement;
                    if (!labelEl?.value.trim() || !promptEl?.value.trim()) return;
                    const newG = { id: `custom_${Date.now()}`, label: labelEl.value.trim(), prompt: promptEl.value.trim(), enabled: true };
                    const updated = [...allGuardrails];
                    const lastGeneralIdx = updated.reduce((acc, g, i) => !g.scope ? i : acc, -1);
                    updated.splice(lastGeneralIdx + 1, 0, newG);
                    updateField('guardrailsJson', updated);
                    labelEl.value = ''; promptEl.value = '';
                  }} style={{ alignSelf: 'flex-start', padding: '6px 14px', fontSize: '12px', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 500 }}>
                    Agregar
                  </button>
                </div>
              </details>

              {wooGuardrails.length > 0 && (
                <>
                  <p style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' as const, letterSpacing: '0.5px', marginTop: '12px', marginBottom: '-4px' }}>🛒 WooCommerce <span style={{ fontWeight: 400, textTransform: 'none' as const }}>(restringen a la IA cuando responde fuera del modo compra)</span></p>
                  {wooGuardrails.map(renderGuardrail)}
                </>
              )}
            </div>
          </div>
        );

      case 'websync': {
        const ctx = webSyncStatus?.context;
        const lastRun = webSyncStatus?.lastRun;
        const baseUrl = ctx?.sourceBaseUrl || webSyncStatus?.defaults?.baseUrl || 'https://www.unibera.edu.ar';
        return (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>Sincronización de datos</h3>
            <p style={{ ...hintStyle, marginBottom: '20px' }}>
              Captura diaria del sitio web institucional para alimentar el contexto informativo del bot.
              Las ofertas de inscripción (Zoho) siguen siendo manuales.
            </p>

            {webSyncMsg && (
              <div style={{
                marginBottom: '16px', padding: '10px 12px', borderRadius: 'var(--radius-sm)',
                background: webSyncMsg.type === 'ok' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
                color: webSyncMsg.type === 'ok' ? '#059669' : '#dc2626',
                fontSize: '13px',
              }}>
                {webSyncMsg.text}
              </div>
            )}

            {webSyncLoading ? (
              <p style={hintStyle}><Loader2 size={14} style={{ display: 'inline', verticalAlign: 'middle' }} /> Cargando estado…</p>
            ) : (
              <>
                <div style={{
                  display: 'grid', gap: '12px', marginBottom: '20px',
                  padding: '14px 16px', border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)', background: 'var(--color-bg-secondary)',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 600 }}>ÚLTIMA CAPTURA</div>
                      <div style={{ fontSize: '15px', fontWeight: 600, marginTop: '2px' }}>{formatSyncDate(ctx?.lastSyncedAt)}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 600 }}>ESTADO</div>
                      <div style={{ fontSize: '15px', fontWeight: 600, marginTop: '2px' }}>{syncStatusLabel(ctx?.lastSyncStatus || lastRun?.status)}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 600 }}>ORIGEN</div>
                      <div style={{ fontSize: '15px', fontWeight: 600, marginTop: '2px' }}>{triggerLabel(ctx?.lastTriggeredBy || lastRun?.triggeredBy)}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 600 }}>ACTIVO</div>
                      <div style={{ fontSize: '15px', fontWeight: 600, marginTop: '2px' }}>{ctx?.enabled ? 'Sí' : 'No'}</div>
                    </div>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                    Fuente: <a href={baseUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--color-primary)' }}>{baseUrl}</a>
                    {lastRun && (
                      <> · Última corrida: {lastRun.pagesFetched ?? 0} páginas · {lastRun.pagesChanged ?? 0} cambios · {lastRun.pdfsFound ?? 0} PDFs</>
                    )}
                  </div>
                  {ctx?.lastSyncError && (
                    <div style={{ fontSize: '12px', color: '#dc2626' }}>Error: {ctx.lastSyncError}</div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '24px' }}>
                  {!ctx && (
                    <button
                      type="button"
                      onClick={handleEnableWebSync}
                      disabled={webSyncRunning}
                      className="volt-btn-primary"
                    >
                      {webSyncRunning ? <Loader2 size={14} className="spin" /> : <Globe2 size={14} />}
                      Habilitar sync Unibera
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleRunWebSync}
                    disabled={webSyncRunning}
                    className="volt-btn-primary"
                  >
                    {webSyncRunning ? <Loader2 size={14} /> : <RefreshCw size={14} />}
                    {webSyncRunning ? 'Actualizando…' : 'Actualizar ahora'}
                  </button>
                  <button
                    type="button"
                    onClick={() => selectedTenantId && loadWebSync(selectedTenantId)}
                    disabled={webSyncLoading || webSyncRunning}
                    style={{
                      fontSize: '13px', padding: '8px 14px',
                      background: 'transparent', border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-sm)', cursor: 'pointer', color: 'var(--color-text)',
                    }}
                  >
                    Refrescar historial
                  </button>
                </div>

                <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>Historial de actualizaciones</h4>
                <p style={{ ...hintStyle, marginBottom: '12px' }}>Auditoría del cron diario y de las syncs manuales.</p>

                {webSyncRuns.length === 0 ? (
                  <p style={hintStyle}>Todavía no hay corridas registradas.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {webSyncRuns.map((run) => {
                      const open = expandedRunId === run.id;
                      const durationMs = run.finishedAt && run.startedAt
                        ? Math.max(0, new Date(run.finishedAt).getTime() - new Date(run.startedAt).getTime())
                        : null;
                      return (
                        <div key={run.id} style={{
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-sm)',
                          background: 'var(--color-bg)',
                        }}>
                          <button
                            type="button"
                            onClick={() => setExpandedRunId(open ? null : run.id)}
                            style={{
                              width: '100%', textAlign: 'left', background: 'transparent', border: 'none',
                              padding: '10px 12px', cursor: 'pointer', color: 'inherit',
                              display: 'grid', gridTemplateColumns: '1.4fr 0.6fr 0.6fr 0.8fr 0.8fr', gap: '8px',
                              fontSize: '12px', alignItems: 'center',
                            }}
                          >
                            <span>{formatSyncDate(run.startedAt)}</span>
                            <span>{triggerLabel(run.triggeredBy)}</span>
                            <span style={{ fontWeight: 600 }}>{syncStatusLabel(run.status)}</span>
                            <span>{durationMs != null ? `${Math.round(durationMs / 1000)}s` : '—'}</span>
                            <span>{run.pagesFetched ?? 0} pág · {run.pagesChanged ?? 0} camb · {run.pdfsFound ?? 0} PDF</span>
                          </button>
                          {open && (
                            <div style={{ padding: '0 12px 12px', fontSize: '12px', color: 'var(--color-text-muted)' }}>
                              {run.errorSummary && <p style={{ color: '#dc2626', marginBottom: '8px' }}>{run.errorSummary}</p>}
                              {Array.isArray(run.detailsJson?.pages) ? (
                                <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                  {run.detailsJson.pages.map((p: any) => (
                                    <li key={p.path}>
                                      {p.ok ? '✓' : '✗'} {p.label || p.path}
                                      {!p.ok && p.error ? ` — ${p.error}` : ` (${p.textLength || 0} chars)`}
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p>Sin detalle por URL.</p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        );
      }

      case 'handoff':
        return (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>Derivación a humano</h3>
            <p style={{ ...hintStyle, marginBottom: '20px' }}>Configurá cuándo y cómo el bot deriva la conversación a un humano.</p>
            <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <label style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>Habilitado</label>
              <input type="checkbox" checked={settings.handoffEnabled} onChange={(e) => updateField('handoffEnabled', e.target.checked)} style={{ accentColor: 'var(--color-primary)' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', ...fieldGap }}>
              <div>
                <label style={labelStyle}>Teléfono humano (E.164)</label>
                <input value={settings.handoffPhoneE164 || ''} onChange={(e) => updateField('handoffPhoneE164', e.target.value)} placeholder="5491100000000" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Keywords de derivación</label>
                <input value={(settings.handoffTriggersJson?.keywords || []).join(', ')} onChange={(e) => updateField('handoffTriggersJson', { ...settings.handoffTriggersJson, keywords: e.target.value.split(',').map((k: string) => k.trim()).filter(Boolean) })} placeholder="humano, asesor, reclamo" style={inputStyle} />
              </div>
            </div>
            <div style={fieldGap}>
              <label style={labelStyle}>Plantilla de mensaje principal</label>
              <textarea value={settings.handoffMessageTemplate || ''} onChange={(e) => updateField('handoffMessageTemplate', e.target.value)} rows={3} style={textareaStyle} placeholder="Te derivo con un asesor: {{wa_me_link}}" />
              <p style={{ ...hintStyle, marginTop: '4px' }}>Mensaje que recibe el cliente. Variables: {'{{wa_me_link}}'}, {'{{lead_name}}'}, {'{{tenant_name}}'}</p>
            </div>
            <div>
              <label style={labelStyle}>Texto prefijado del wa.me</label>
              <textarea value={settings.handoffWaMeTemplate || ''} onChange={(e) => updateField('handoffWaMeTemplate', e.target.value)} rows={2} style={textareaStyle} placeholder="Hola, soy {{lead_name}} y vengo desde el bot." />
              <p style={{ ...hintStyle, marginTop: '4px' }}>Texto que se precarga en el link wa.me. Variables: {'{{lead_name}}'}, {'{{lead_phone}}'}, {'{{handoff_reason}}'}, {'{{tenant_name}}'}</p>
            </div>
          </div>
        );

      default:
        return null;
    }
  }

  const visibleTabs = useMemo(() => {
    // Hasta saber el flag, ocultamos secciones que en v2 no van (evita flash en Gabinete).
    // En tenants v1 aparecen apenas ready=true.
    // Con web sync (IUDI): el catálogo académico vive en Sincronización, no en Productos/Envíos.
    if (!bookingFlagsReady || catalogV2 || hideEcommerceSkeleton) {
      return TABS.filter((t) => !HIDDEN_WHEN_WEB_SYNC.includes(t.id));
    }
    return TABS;
  }, [bookingFlagsReady, catalogV2, hideEcommerceSkeleton]);
  const groups = [...new Set(visibleTabs.map((t) => t.group))];
  const activeTabData = visibleTabs.find((t) => t.id === activeTab) || TABS.find((t) => t.id === activeTab);
  const ActiveIcon = activeTabData?.icon;

  /* ─── Mobile Layout ─── */
  if (isMobile) {
    return (
      <div className="volt-page">
        <div className="volt-page-header">
          <div>
            <h1 className="volt-page-title">Bot / IA</h1>
            <p className="volt-page-sub">Configurá el contexto, personalidad y motor de tu asistente.</p>
          </div>
          {activeTab !== 'websync' && (
            <button type="button" onClick={handleSave} disabled={saving || !settings} className="volt-btn-primary">
              <Save size={14} /> {saving ? 'Guardando...' : 'Guardar'}
            </button>
          )}
        </div>

        {isSuperAdmin && tenants.length > 0 && (
          <div className="volt-panel">
            <div className="volt-panel-body volt-config-page">
              <label className="volt-label">Tenant</label>
              <select value={selectedTenantId} onChange={(e) => { setSelectedTenantId(e.target.value); loadSettings(e.target.value); }} style={{ ...inputStyle, fontSize: '13px' }}>
                {tenants.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
          </div>
        )}

        <label className="volt-label" htmlFor="bot-section">Sección</label>
        <select
          id="bot-section"
          className="volt-pick-select"
          value={activeTab}
          onChange={(e) => setActiveTab(e.target.value as TabId)}
        >
          {groups.map((group) => (
            <optgroup key={group} label={group}>
              {visibleTabs.filter((t) => t.group === group).map((tab) => (
                <option key={tab.id} value={tab.id}>{tab.label}</option>
              ))}
            </optgroup>
          ))}
        </select>
        <div className="volt-pick-body">
          {renderContent()}
        </div>
      </div>
    );
  }

  /* ─── Desktop Layout (mismo patrón que turnera) ─── */
  return (
    <div className="volt-config-wrapper">
      <div className="volt-bot-shell">
        <div className="volt-bot-sidebar">
          {isSuperAdmin && tenants.length > 0 && (
            <div style={{ padding: '0 12px 12px', borderBottom: '1px solid var(--color-border)', marginBottom: '8px' }}>
              <label className="volt-label">Tenant</label>
              <select value={selectedTenantId} onChange={(e) => { setSelectedTenantId(e.target.value); loadSettings(e.target.value); }} style={{ ...inputStyle, fontSize: '12px', padding: '6px 10px' }}>
                {tenants.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
          )}
          {groups.map((group) => (
            <div key={group}>
              <div className="volt-bot-nav-group">{group}</div>
              {visibleTabs.filter((t) => t.group === group).map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                const hasContent = ['engine', 'guardrails', 'handoff', 'websync'].includes(tab.id) ? false : sectionHasContent(tab.id as keyof PromptBuilder);
                return (
                  <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} className={`volt-bot-nav-item${isActive ? ' volt-bot-nav-item-active' : ''}`}>
                    <Icon size={15} />
                    <span style={{ flex: 1 }}>{tab.label}</span>
                    {hasContent && <span className="volt-dot-filled" />}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="volt-bot-main">
          <div className="volt-bot-toolbar">
            <h2>{activeTabData?.label}</h2>
            {activeTab !== 'websync' && (
              <button type="button" onClick={handleSave} disabled={saving || !settings} className="volt-btn-primary">
                <Save size={15} /> {saving ? 'Guardando...' : 'Guardar'}
              </button>
            )}
          </div>
          <div className="volt-bot-content volt-config-page">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
}
