import React, { useState, useEffect, useRef } from 'react';
import { Search, Loader2, Map as MapIcon, ExternalLink, Star, Plus, Check, Info, Maximize2, X, StopCircle, RotateCcw, Layers, Terminal, Globe, MessageSquare, Trash2, LayoutList, ChevronRight, ImageOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { db, auth } from '../../lib/firebase';
import { doc, setDoc, serverTimestamp, collection, addDoc, writeBatch, getDocs, query, orderBy, limit, updateDoc, getDoc } from 'firebase/firestore';
import LeadResultsModal from './LeadResultsModal';

declare global {
  interface Window {
    google: any;
  }
}

// --- TIPOS ---
type WebsiteStatus = "WEB_REAL" | "SOCIAL_DIRECTORY" | "NO_WEB";
type ScanStatus = 'idle' | 'searching' | 'stopped' | 'finished';

interface Lead {
  id: string; // place_id
  name: string;
  address: string;
  rating: number;
  reviews: number;
  lat: number;
  lng: number;
  mapsUrl: string;
  website?: string;
  photoUrl?: string;
  websiteStatus: WebsiteStatus;
  addedToCrm?: boolean;
}

interface ScanSession {
  id: string;
  center: { lat: number, lng: number };
  radius: number;
  niche: string;
  date: any;
  leadsCount: number;
  mode: 'simple' | 'deep';
  status: ScanStatus;
  scanKey: string;
  tags?: string[];
}

const SOCIAL_DOMAINS = [
  "instagram.com", "facebook.com", "tiktok.com", "linkedin.com", "twitter.com",
  "linktr.ee", "linktree.com", "wa.me", "whatsapp.com", "t.me",
  "doctoralia", "topdoctors", "paginasamarillas", "yelp", "tripadvisor", 
  "foursquare", "trustpilot", "google.com/maps", "business.site", "sites.google.com"
];

const NICHE_VARIANTS: Record<string, string[]> = {
  "reformas": ["reformas", "empresa de reformas", "reforma integral", "construcción", "interiorismo", "albañilería", "reformas cocinas", "reformas baños", "rehabilitación fachadas", "pintores"],
  "abogados": ["abogados", "bufete de abogados", "asesoría jurídica", "despacho de abogados", "abogado laboralista", "abogado penalista", "abogado divorcios"],
  "dentistas": ["dentista", "clínica dental", "odontólogo", "ortodoncia", "implantes dentales", "estética dental", "periodoncia"],
  "estetica": ["centro de estética", "peluquería", "salón de belleza", "uñas", "depilación láser", "tratamientos faciales"],
  "psicologo": ["psicólogo", "psicología", "psicoterapeuta", "centro de psicología", "terapia", "terapeuta", "salud mental", "psicoanálisis"],
  "clinic": ["clínica", "centro médico", "salud", "doctor", "consulta médica", "especialista"],
  "inmobiliaria": ["inmobiliaria", "agencia inmobiliaria", "venta de pisos", "alquileres", "gestión inmobiliaria"]
};

const MapScraperView: React.FC = () => {
  // --- ESTADOS ---
  const [activeTab, setActiveTab] = useState<'simple' | 'deep'>('deep'); 
  const [config, setConfig] = useState({ 
    niche: '', radius: 1.5, maxLeads: 100, minRating: 0, minReviews: 0, analyzeWeb: true 
  });
  
  const [status, setStatus] = useState<ScanStatus>('idle');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const [resultsExpanded, setResultsExpanded] = useState(false);
  const [historicalScans, setHistoricalScans] = useState<ScanSession[]>([]);
  const [showHistoryList, setShowHistoryList] = useState(false);
  const [processingLeads, setProcessingLeads] = useState<Record<string, boolean>>({});

  const [tags, setTags] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Refs
  const currentRunIdRef = useRef<string | null>(null);
  const isCancelledRef = useRef<boolean>(false);
  const processedIdsRef = useRef<Set<string>>(new Set());
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const serviceRef = useRef<any>(null); // PlacesService
  const markersRef = useRef<any[]>([]);
  const scanCirclesRef = useRef<any[]>([]);
  const searchCircleRef = useRef<any>(null);
  const centerMarkerRef = useRef<any>(null);
  const logsRef = useRef<HTMLDivElement>(null);

  // Auto-scroll logs
  useEffect(() => {
    if (logsRef.current) {
        logsRef.current.scrollTop = 0;
    }
  }, [logs]);

  // --- INICIALIZACIÓN ---
  useEffect(() => {
    const timer = setInterval(() => {
      if (window.google && window.google.maps && mapRef.current && !mapInstance.current) {
        initMap();
        clearInterval(timer);
      }
    }, 500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => { loadScans(); }, []);

  useEffect(() => {
    if (!config.niche || config.niche.length < 3) {
      setTags([]); setSelectedTags([]); return;
    }
    const base = config.niche.toLowerCase().trim();
    let variants = [base];
    Object.keys(NICHE_VARIANTS).forEach(k => {
      if (base.includes(k) || k.includes(base)) {
        variants = [...variants, ...NICHE_VARIANTS[k]];
      }
    });
    const finalTags = [...new Set(variants)].slice(0, 12);
    setTags(finalTags);
    setSelectedTags(finalTags);
  }, [config.niche]);

  const addLog = (msg: string) => {
    setLogs(prev => [`> ${msg}`, ...prev].slice(0, 100));
  };

  const initMap = async () => {
    const center = { lat: 41.3851, lng: 2.1734 }; 
    const { Map } = await window.google.maps.importLibrary("maps");
    const { AdvancedMarkerElement } = await window.google.maps.importLibrary("marker");
    
    // Configuración del mapa (sin styles para evitar warning)
    mapInstance.current = new Map(mapRef.current, {
      center, zoom: 13, disableDefaultUI: true, mapId: "LEADHUNTER_MAP_v3",
    });

    // Inicializar el servicio Legacy (Más compatible)
    serviceRef.current = new window.google.maps.places.PlacesService(mapInstance.current);

    const pin = document.createElement("div");
    pin.innerHTML = `<div style="width:24px;height:24px;background:white;border:4px solid #7C3AED;border-radius:50%;box-shadow:0 0 15px rgba(0,0,0,0.5);"></div>`;
    
    centerMarkerRef.current = new AdvancedMarkerElement({
      map: mapInstance.current, position: center, content: pin, gmpDraggable: true
    });

    searchCircleRef.current = new window.google.maps.Circle({
      strokeColor: "#7C3AED", strokeOpacity: 0.8, strokeWeight: 2, fillColor: "#7C3AED", fillOpacity: 0.1,
      map: mapInstance.current, center, radius: config.radius * 1000
    });

    centerMarkerRef.current.addListener('drag', () => {
      searchCircleRef.current.setCenter(centerMarkerRef.current.position);
    });

    centerMarkerRef.current.addListener('dragend', () => {
      addLog("📍 Zona de búsqueda actualizada.");
    });
  };

  useEffect(() => {
    if (searchCircleRef.current) searchCircleRef.current.setRadius(config.radius * 1000);
  }, [config.radius]);

  // --- MOTOR DE BÚSQUEDA (LEGACY SERVICE) ---

  const stopScan = () => {
    isCancelledRef.current = true;
    setStatus('stopped');
    addLog("🛑 Rastreo detenido.");
  };

  // Wrapper Promisificado para textSearch (Lista)
  const textSearchPromise = (request: any): Promise<any[]> => {
    return new Promise((resolve) => {
      serviceRef.current.textSearch(request, (results: any[], status: any) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK && results) {
          resolve(results);
        } else {
          resolve([]);
        }
      });
    });
  };

  // Wrapper Promisificado para getDetails (Detalles individuales)
  const getDetailsPromise = (placeId: string): Promise<any> => {
    return new Promise((resolve) => {
      const req = {
        placeId: placeId,
        fields: ['name', 'website', 'url', 'formatted_phone_number', 'formatted_address', 'rating', 'user_ratings_total', 'photos', 'geometry']
      };
      serviceRef.current.getDetails(req, (place: any, status: any) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK) {
          resolve(place);
        } else {
          resolve(null);
        }
      });
    });
  };

  const startScan = async (e?: any, isRedo = false) => {
    if (e) e.preventDefault();
    
    if (!config.niche) { addLog("⚠️ Especifica un nicho."); return; }
    if (!window.google) return;
    if (selectedTags.length === 0) { addLog("⚠️ Selecciona keywords."); return; }

    isCancelledRef.current = false;
    
    setStatus('searching');
    setLogs([]); 
    
    if (!isRedo) {
      setLeads([]); clearMarkers(); processedIdsRef.current.clear();
    }

    const pos = centerMarkerRef.current.position;
    // Ensure coordinates are numbers
    const centerLat = typeof pos.lat === 'function' ? pos.lat() : pos.lat;
    const centerLng = typeof pos.lng === 'function' ? pos.lng() : pos.lng;
    const center = { lat: centerLat, lng: centerLng };

    addLog("🚀 SISTEMA INICIADO");
    addLog(`📍 Centro: ${center.lat.toFixed(4)}, ${center.lng.toFixed(4)}`);
    
    // 1. CREAR SESIÓN DB (Optimistic Persistence)
    let scanRefId: string | null = null;
    try {
        addLog("💾 Registrando sesión...");
        const sessionData = {
            center, 
            radius: config.radius * 1000, 
            niche: config.niche,
            mode: activeTab, 
            date: serverTimestamp(), 
            status: 'searching', 
            leadsCount: 0, 
            tags: selectedTags,
            createdBy: auth.currentUser?.uid || 'unknown'
        };
        
        // FIX: Generamos ID en cliente para no bloquear si la red es lenta
        const newScanRef = doc(collection(db, "map_scans"));
        scanRefId = newScanRef.id;
        
        // Escribimos sin await (Fire & Forget, el SDK de Firebase gestiona la cola offline/sync)
        setDoc(newScanRef, sessionData).catch(e => console.warn("Background save warning:", e));
        
        currentRunIdRef.current = scanRefId;
        addLog(`✅ Sesión activa: ${scanRefId.slice(0,6)}`);
    } catch (err: any) {
        addLog(`❌ Error inicializando DB: ${err.message}`);
        setStatus('stopped');
        return; 
    }
    
    // Generar Zonas
    let points = [{ ...center, id: 1 }];
    if (activeTab === 'deep') {
      const r = config.radius * 1000 * 0.6; // Slightly tighter grid to overlap well
      const angles = [0, 45, 90, 135, 180, 225, 270, 315];
      angles.forEach((a, idx) => {
        const offset = computeOffset(center, r, a);
        points.push({ ...offset, id: idx + 2 });
      });
    }

    addLog(`🗺️ Dividiendo área en ${points.length} zonas de rastreo...`);

    let totalFound = 0;

    try {
      mainLoop:
      for (let i = 0; i < points.length; i++) {
        const point = points[i];
        if (isCancelledRef.current) break mainLoop;
        
        addLog(`>>> 📡 ESCANEANDO ZONA ${point.id} DE ${points.length}`);
        
        // Mover mapa visualmente
        if (mapInstance.current) mapInstance.current.panTo({ lat: point.lat, lng: point.lng });

        for (const tag of selectedTags) {
          if (isCancelledRef.current) break mainLoop;
          if (leads.length >= config.maxLeads) {
              addLog("⚠️ Límite de leads alcanzado.");
              break mainLoop;
          }

          addLog(`   🔎 Buscando: "${tag}"...`);

          // 1. BÚSQUEDA DE LISTA (Ligera)
          const searchRequest = {
            location: point,
            radius: activeTab === 'deep' ? config.radius * 600 : config.radius * 1000,
            query: tag
          };
          
          const rawResults = await textSearchPromise(searchRequest);
          
          if (isCancelledRef.current) break mainLoop;
          if (rawResults.length === 0) continue;

          // 2. FILTRADO PRELIMINAR Y DETALLES (Pesada)
          let validBatch: Lead[] = [];
          
          // Procesar en pequeños lotes para no bloquear UI
          const chunks = chunkArray(rawResults, 5);
          
          for (const chunk of chunks) {
            if (isCancelledRef.current) break mainLoop;
            
            const detailPromises = chunk.map(async (p) => {
               if (processedIdsRef.current.has(p.place_id)) return null;
               
               // STRICT DISTANCE CHECK FROM MAIN CENTER
               const pLat = p.geometry?.location?.lat();
               const pLng = p.geometry?.location?.lng();
               
               if (!pLat || !pLng) return null;

               const distanceFromCenter = getDistanceFromLatLonInKm(center.lat, center.lng, pLat, pLng);
               if (distanceFromCenter > config.radius) {
                   // Skip silently (out of bounds)
                   return null; 
               }

               // Filtros básicos rápidos
               if (config.minRating > 0 && (p.rating || 0) < config.minRating) return null;
               if (config.minReviews > 0 && (p.user_ratings_total || 0) < config.minReviews) return null;
               
               // Obtener detalles completos (Web, Teléfono)
               const details = await getDetailsPromise(p.place_id);
               if (!details) return null;

               // Clasificación Web
               const web = details.website || "";
               const isSocial = SOCIAL_DOMAINS.some(d => web.toLowerCase().includes(d));
               const wStatus: WebsiteStatus = !web ? "NO_WEB" : (isSocial ? "SOCIAL_DIRECTORY" : "WEB_REAL");

               if (wStatus === "WEB_REAL") return null; // Ignoramos los que ya tienen web bien

               return {
                  id: p.place_id,
                  name: details.name || p.name,
                  address: details.formatted_address || p.formatted_address,
                  lat: pLat,
                  lng: pLng,
                  rating: details.rating || 0,
                  reviews: details.user_ratings_total || 0,
                  mapsUrl: details.url,
                  website: web,
                  websiteStatus: wStatus,
                  photoUrl: details.photos?.[0]?.getUrl({maxWidth: 400})
               } as Lead;
            });

            const results = await Promise.all(detailPromises);
            const valid = results.filter((r): r is Lead => r !== null);
            
            valid.forEach(l => {
                processedIdsRef.current.add(l.id);
                validBatch.push(l);
                plotMarker(l);
            });

            // Pequeña pausa entre chunks para no saturar API
            await new Promise(r => setTimeout(r, 200));
          }

          if (validBatch.length > 0) {
            addLog(`      ✨ ${validBatch.length} oportunidades encontradas.`);
            setLeads(prev => [...prev, ...validBatch]);
            totalFound += validBatch.length;
            
            // SAVE BATCH IMMEDIATELY (Critical Fix)
            if (scanRefId) {
                const b = writeBatch(db);
                validBatch.forEach(l => b.set(doc(db, "map_scans", scanRefId!, "leads", l.id), l));
                try {
                    await b.commit();
                    // Optional: Update counter periodically
                    await updateDoc(doc(db, "map_scans", scanRefId), { leadsCount: totalFound });
                } catch (e) {
                    console.error("Batch save error", e);
                }
            }
          }
        }
        addLog(`✅ Zona ${point.id} finalizada.`);
      }

      if (!isCancelledRef.current) {
        addLog("🎉 RASTREO COMPLETADO CON ÉXITO.");
        setStatus('finished');
        
        // Final update
        if (scanRefId) {
            await updateDoc(doc(db, "map_scans", scanRefId), { status: 'finished', leadsCount: totalFound }).catch(() => {});
            addLog("💾 Sesión guardada y cerrada correctamente.");
            
            // Reload history list to include this new scan immediately
            loadScans(); 
        }
      }

    } catch (err: any) {
      console.error(err);
      setStatus('stopped');
      addLog(`❌ Error: ${err.message}`);
    }
  };

  // --- HELPERS ---

  const chunkArray = (arr: any[], size: number) => {
    return Array.from({ length: Math.ceil(arr.length / size) }, (v, i) =>
      arr.slice(i * size, i * size + size)
    );
  };

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) setSelectedTags(selectedTags.filter(t => t !== tag));
    else setSelectedTags([...selectedTags, tag]);
  };

  const getDistanceFromLatLonInKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1); 
    const dLon = deg2rad(lon2 - lon1); 
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2); 
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
    const d = R * c; // Distance in km
    return d;
  };

  const deg2rad = (deg: number) => {
    return deg * (Math.PI/180);
  };

  const computeOffset = (center: any, dist: number, bearing: number) => {
    const R = 6378137;
    const lat1 = center.lat * Math.PI / 180;
    const lon1 = center.lng * Math.PI / 180;
    const brng = bearing * Math.PI / 180;
    const lat2 = Math.asin(Math.sin(lat1) * Math.cos(dist / R) + Math.cos(lat1) * Math.sin(dist / R) * Math.cos(brng));
    const lon2 = lon1 + Math.atan2(Math.sin(brng) * Math.sin(dist / R) * Math.cos(lat1), Math.cos(dist / R) - Math.sin(lat1) * Math.sin(lat2));
    return { lat: lat2 * 180 / Math.PI, lng: lon2 * 180 / Math.PI };
  };

  const plotMarker = (lead: Lead) => {
    const div = document.createElement("div");
    div.className = `w-4 h-4 rounded-full border-2 border-white shadow-lg cursor-pointer transition-transform hover:scale-150`;
    div.style.backgroundColor = lead.websiteStatus === "NO_WEB" ? "#EF4444" : "#F59E0B";
    
    // Add click event to marker to scroll to result in list
    div.addEventListener('click', () => {
       // Optional: Logic to highlight lead in list
    });

    const m = new window.google.maps.marker.AdvancedMarkerElement({
      map: mapInstance.current, position: { lat: lead.lat, lng: lead.lng }, content: div, title: lead.name
    });
    markersRef.current.push(m);
  };

  const clearMarkers = () => { markersRef.current.forEach(m => m.map = null); markersRef.current = []; };

  const loadScans = async () => {
    try {
        const snap = await getDocs(query(collection(db, "map_scans"), orderBy("date", "desc"), limit(30)));
        const s: ScanSession[] = [];
        snap.forEach(d => s.push({ id: d.id, ...d.data() } as any));
        setHistoricalScans(s);
        renderHistoricalCircles(s);
    } catch (e) { console.warn("History skipped"); }
  };

  const renderHistoricalCircles = (scans: ScanSession[]) => {
    scanCirclesRef.current.forEach(c => c.setMap(null));
    scanCirclesRef.current = scans.map(s => {
      // Create the red circle "Seal"
      const c = new window.google.maps.Circle({
        strokeColor: "#EF4444", 
        strokeOpacity: 0.8, // More visible
        strokeWeight: 2, 
        fillColor: "#EF4444", 
        fillOpacity: 0.15, // Slight fill to look like a "zone"
        map: mapInstance.current, 
        center: s.center, 
        radius: s.radius, 
        clickable: true,
        zIndex: 1 // Ensure it sits below markers but above map
      });
      
      // Click listener to load leads from this scan
      c.addListener('click', () => {
          addLog(`🖱️ Click en zona guardada: ${s.niche}`);
          loadLeadsFromScan(s);
      });
      
      return c;
    });
  };

  const loadLeadsFromScan = async (scan: ScanSession) => {
    addLog(`📂 Cargando historial: ${scan.niche} (${scan.leadsCount} leads)...`);
    setLeads([]); clearMarkers(); processedIdsRef.current.clear(); setStatus('finished');
    
    try {
        // Fetch subcollection "leads"
        const leadsRef = collection(db, "map_scans", scan.id, "leads");
        const snap = await getDocs(leadsRef);
        
        if (snap.empty) {
            addLog("⚠️ No hay leads guardados en este escaneo.");
            return;
        }

        const loaded: Lead[] = [];
        const bounds = new window.google.maps.LatLngBounds();

        snap.forEach(d => {
          const l = d.data() as Lead;
          loaded.push(l); 
          plotMarker(l); 
          processedIdsRef.current.add(l.id);
          bounds.extend({ lat: l.lat, lng: l.lng });
        });
        
        setLeads(loaded);
        addLog(`✅ Visualizando ${loaded.length} leads del historial.`);

        if (mapInstance.current) {
            mapInstance.current.fitBounds(bounds); // Smart auto-zoom to see results
            
            // Adjust circles visualization
            centerMarkerRef.current.position = scan.center;
            searchCircleRef.current.setCenter(scan.center);
            searchCircleRef.current.setRadius(scan.radius);
        }
        
        setConfig(prev => ({ ...prev, niche: scan.niche, radius: scan.radius / 1000 }));
    } catch (e: any) { 
        console.error(e);
        addLog(`❌ Error cargando historial: ${e.message}`); 
    }
  };

  const addToCrm = async (lead: Lead) => {
    if (lead.addedToCrm || processingLeads[lead.id]) return;
    
    setProcessingLeads(p => ({ ...p, [lead.id]: true }));
    
    try {
      // 1. Check if lead exists in main CRM collection by ID (Place ID usually)
      const leadRef = doc(db, "crm_leads", lead.id);
      const leadSnap = await getDoc(leadRef);

      const userId = auth.currentUser?.uid || "system";
      
      // Basic data mapping
      const baseData = {
          name: lead.name,
          address: lead.address,
          rating: lead.rating,
          reviews: lead.reviews,
          mapsUrl: lead.mapsUrl,
          website: lead.website || "",
          websiteStatus: lead.websiteStatus,
          photoUrl: lead.photoUrl || "",
          city: lead.address.split(',').pop()?.trim() || "Desconocida",
          updatedAt: serverTimestamp(),
          // Hashes for deduplication
          dedupKeys: {
              nameAddressHash: (lead.name + lead.address).replace(/\s/g, '').toLowerCase()
          }
      };

      if (!leadSnap.exists()) {
          // CREATE NEW
          await setDoc(leadRef, {
              ...baseData,
              leadId: lead.id,
              placeId: lead.id,
              folderId: "general", // Default inbox
              ownerUserId: userId, // Current user claims it initially
              status: "NUEVO",
              priority: "MEDIUM",
              source: "leadhunter",
              createdAt: serverTimestamp(),
              tags: ["importado_mapa", config.niche],
              notes: "Importado desde LeadHunter Maps",
          });

          // Log creation event
          await addDoc(collection(db, "crm_leads", lead.id, "timeline"), {
              type: "CREATED",
              userId: userId,
              createdAt: serverTimestamp(),
              payload: { source: "Map Scraper" }
          });

          addLog(`✔️ Lead guardado en CRM: ${lead.name}`);
      } else {
          // UPDATE EXISTING (Merge)
          await setDoc(leadRef, baseData, { merge: true });
          
          // Log update event
          await addDoc(collection(db, "crm_leads", lead.id, "timeline"), {
              type: "UPDATED_FROM_IMPORT",
              userId: userId,
              createdAt: serverTimestamp(),
              payload: { source: "Map Scraper" }
          });
          
          addLog(`🔄 Lead actualizado en CRM: ${lead.name}`);
      }

      // 2. Update local state
      setLeads(prev => prev.map(l => l.id === lead.id ? { ...l, addedToCrm: true } : l));
      
    } catch (e: any) { 
      console.error(e);
      addLog(`❌ Error guardando ${lead.name}: ${e.message}`); 
    } finally {
        // 3. Always unblock button
        setProcessingLeads(p => ({ ...p, [lead.id]: false }));
    }
  };

  return (
    <div className="flex h-[calc(100vh-140px)] gap-6 relative">
      <LeadResultsModal 
        isOpen={resultsExpanded} onClose={() => setResultsExpanded(false)} 
        leads={leads} onAddToCrm={addToCrm} processingLeads={processingLeads} 
      />

      {/* PANEL IZQUIERDO (CONTROLES + LISTA) */}
      <div className="w-96 flex flex-col gap-4">
          
          {/* CONTROLS */}
          <div className="bg-zinc-900 border border-white/10 rounded-xl overflow-hidden flex flex-col shadow-2xl shrink-0">
            <div className="flex border-b border-white/10 bg-black/40">
              <button onClick={() => setActiveTab('simple')} className={`flex-1 py-3 text-xs font-bold uppercase transition-all ${activeTab === 'simple' ? 'text-brand border-b-2 border-brand bg-brand/5' : 'text-gray-500 hover:text-white'}`}>Búsqueda Simple</button>
              <button onClick={() => setActiveTab('deep')} className={`flex-1 py-3 text-xs font-bold uppercase transition-all ${activeTab === 'deep' ? 'text-brand border-b-2 border-brand bg-brand/5' : 'text-gray-500 hover:text-white'}`}>Exhaustiva (Grid)</button>
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-gray-500 uppercase flex items-center gap-2"><Search size={10}/> Nicho</label>
                <input value={config.niche} onChange={e => setConfig({...config, niche: e.target.value})} className="w-full bg-black border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-brand outline-none" placeholder="ej. Psicólogo, Reformas..." />
                
                {tags.length > 0 && (
                  <div className="mt-3">
                    <label className="text-[10px] font-mono text-gray-500 uppercase mb-2 block">Variables de búsqueda</label>
                    <div className="flex flex-wrap gap-1.5">
                      {tags.map(t => (
                        <button key={t} onClick={() => toggleTag(t)} className={`text-[9px] px-2 py-1 rounded-full border transition-all ${selectedTags.includes(t) ? 'bg-brand/20 border-brand text-white' : 'bg-transparent border-white/10 text-gray-500 hover:border-white/30'}`}>{t}</button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase">Radio (KM)</label>
                  <input type="number" step="0.5" value={config.radius} onChange={e => setConfig({...config, radius: Number(e.target.value)})} className="w-full bg-black border border-white/10 rounded-lg p-2 text-sm text-white" />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase">Máx Leads</label>
                  <input type="number" value={config.maxLeads} onChange={e => setConfig({...config, maxLeads: Number(e.target.value)})} className="w-full bg-black border border-white/10 rounded-lg p-2 text-sm text-white" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase">Rating Mín</label>
                  <select value={config.minRating} onChange={e => setConfig({...config, minRating: Number(e.target.value)})} className="w-full bg-black border border-white/10 rounded-lg p-2 text-sm text-white outline-none">
                    <option value="0">Cualquiera</option><option value="3.5">3.5+</option><option value="4">4.0+</option><option value="4.5">4.5+</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase">Reseñas Mín</label>
                  <input type="number" value={config.minReviews} onChange={e => setConfig({...config, minReviews: Number(e.target.value)})} className="w-full bg-black border border-white/10 rounded-lg p-2 text-sm text-white" />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                {status === 'searching' ? (
                  <button onClick={stopScan} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 animate-pulse"><StopCircle size={18} /> DETENER</button>
                ) : (
                  <>
                    <button onClick={() => startScan()} className="flex-1 bg-brand hover:bg-brand-dark text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 shadow-lg shadow-brand/20"><MapIcon size={18} /> {status === 'finished' ? 'REINICIAR' : 'RASTREAR'}</button>
                    {(leads.length > 0 || historicalScans.length > 0) && <button onClick={() => startScan(null, true)} className="w-12 bg-white/5 border border-white/10 rounded-lg flex items-center justify-center text-gray-400 hover:text-white" title="Rehacer sin duplicados"><RotateCcw size={18} /></button>}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* RESULTS LIST (EXPANDED - Replaces Carousel) */}
          <div className="flex-1 bg-zinc-900 border border-white/10 rounded-xl overflow-hidden flex flex-col shadow-2xl min-h-0">
             <div className="p-3 border-b border-white/10 bg-black/40 flex justify-between items-center">
                 <div className="flex items-center gap-2">
                    <LayoutList size={14} className="text-gray-400"/>
                    <span className="text-[10px] font-bold uppercase text-gray-400">Resultados ({leads.length})</span>
                 </div>
                 <button onClick={() => setResultsExpanded(true)} className="text-brand hover:text-white text-[10px] uppercase font-bold flex items-center gap-1">
                    <Maximize2 size={12}/> Expandir
                 </button>
             </div>
             <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-thin">
                 {leads.length === 0 ? (
                     <div className="text-center text-gray-600 py-10 text-xs flex flex-col items-center">
                        <Search size={24} className="mb-2 opacity-20" />
                        Esperando resultados...
                     </div>
                 ) : (
                     leads.map(lead => (
                         <div key={lead.id} className="bg-black/40 border border-white/5 rounded-lg p-3 hover:border-brand/30 transition-all group flex gap-3">
                             {/* IMAGE */}
                             <div className="w-16 h-16 shrink-0 bg-black rounded-lg border border-white/10 overflow-hidden">
                                 {lead.photoUrl ? (
                                     <img src={lead.photoUrl} alt={lead.name} className="w-full h-full object-cover" />
                                 ) : (
                                     <div className="w-full h-full flex items-center justify-center text-gray-700 bg-white/5">
                                         <ImageOff size={16} />
                                     </div>
                                 )}
                             </div>

                             {/* CONTENT */}
                             <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start mb-1">
                                    <h4 className="text-sm font-bold text-white truncate" title={lead.name}>{lead.name}</h4>
                                    <div className="flex items-center gap-1 text-[10px] text-yellow-500 shrink-0"><Star size={8} fill="currentColor"/> {lead.rating}</div>
                                </div>
                                <div className="flex items-center gap-2 mb-2">
                                    {lead.websiteStatus === "NO_WEB" ? (
                                        <span className="text-[9px] text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded border border-red-500/20">SIN WEB</span>
                                    ) : (
                                        <span className="text-[9px] text-yellow-400 bg-yellow-500/10 px-1.5 py-0.5 rounded border border-yellow-500/20">DIRECTORIO</span>
                                    )}
                                </div>
                                <div className="flex gap-2">
                                    <a href={lead.mapsUrl} target="_blank" className="p-1.5 bg-white/5 rounded hover:bg-white/10 text-gray-400 hover:text-white"><ExternalLink size={12}/></a>
                                    <button 
                                        onClick={() => addToCrm(lead)}
                                        disabled={lead.addedToCrm || processingLeads[lead.id]}
                                        className={`flex-1 py-1 rounded text-[10px] font-bold flex items-center justify-center gap-1 transition-all ${lead.addedToCrm ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-brand text-white hover:bg-brand-dark'}`}
                                    >
                                        {processingLeads[lead.id] ? <Loader2 size={10} className="animate-spin"/> : lead.addedToCrm ? <Check size={10}/> : <Plus size={10}/>}
                                        {lead.addedToCrm ? 'Guardado' : 'CRM'}
                                    </button>
                                </div>
                             </div>
                         </div>
                     ))
                 )}
             </div>
          </div>
      </div>

      {/* MAPA */}
      <div className="flex-1 rounded-xl border border-white/10 overflow-hidden relative bg-[#0a0a0a]">
        <div ref={mapRef} className="w-full h-full" />
        
        <div className="absolute top-4 left-4 flex gap-2">
          <button 
            onClick={() => setShowHistoryList(!showHistoryList)}
            className="bg-black/90 backdrop-blur border border-white/10 px-4 py-2 rounded-full text-white font-bold text-xs flex items-center gap-2 shadow-xl hover:bg-zinc-900 transition-all pointer-events-auto"
          >
            <Layers size={14} className="text-brand" /> {historicalScans.length} Scans Guardados
          </button>
        </div>

        {showHistoryList && (
          <div className="absolute top-16 left-4 w-72 bg-zinc-900 border border-white/10 rounded-xl shadow-2xl p-2 z-20 animate-in fade-in slide-in-from-top-2">
            <div className="flex justify-between items-center p-2 mb-1">
              <span className="text-[10px] font-bold text-gray-500 uppercase">Historial Reciente</span>
              <button onClick={() => setShowHistoryList(false)}><X size={14}/></button>
            </div>
            <div className="max-h-64 overflow-y-auto space-y-1 pr-1 scrollbar-thin">
              {historicalScans.map(s => (
                <button key={s.id} onClick={() => { loadLeadsFromScan(s); setShowHistoryList(false); }} className="w-full text-left p-2.5 rounded-lg hover:bg-white/5 flex justify-between items-center group">
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-brand transition-colors">{s.niche}</div>
                    <div className="text-[9px] text-gray-500">{(s.radius/1000).toFixed(1)}KM · {s.leadsCount} leads</div>
                  </div>
                  <ChevronRight size={12} className="text-gray-700" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* LOGS OVERLAY - BOTTOM RIGHT (Resized to w-96 h-64) */}
        <div className="absolute bottom-6 right-6 w-96 bg-black/80 backdrop-blur-md border border-white/10 rounded-lg overflow-hidden shadow-2xl flex flex-col font-mono text-[10px] pointer-events-none z-10">
            <div className="bg-black/50 p-2 border-b border-white/5 flex items-center gap-2 text-gray-400">
                <Terminal size={12} className="text-brand"/> SYSTEM CONSOLE
            </div>
            <div ref={logsRef} className="h-64 overflow-y-auto p-3 space-y-1 scrollbar-hide pointer-events-auto">
                {logs.map((l, i) => (
                    <div key={i} className={`leading-tight truncate ${l.startsWith('>') ? 'text-brand font-bold' : 'text-gray-500'}`}>
                        {l}
                    </div>
                ))}
                {logs.length === 0 && <span className="text-gray-700 italic">Sistema listo para iniciar...</span>}
            </div>
        </div>

        <div className="absolute bottom-6 left-6 bg-black/80 backdrop-blur border border-white/10 p-3 rounded-lg text-[10px] font-mono text-gray-400 space-y-1.5 pointer-events-none shadow-xl z-10">
           <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-red-500"></div> Sin Web / Crítico</div>
           <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-yellow-500"></div> Directorio / RRSS</div>
           <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-brand"></div> Zona Actual</div>
        </div>
      </div>
    </div>
  );
};

export default MapScraperView;