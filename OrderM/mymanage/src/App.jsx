import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  Inbox,
  ShoppingCart,
  AlertTriangle,
  FileText,
  Users,
  CheckCircle2,
  Clock,
  MessageSquare,
  Mic,
  Mail,
  Globe,
  MoreHorizontal,
  Search,
  Filter,
  ArrowRight,
  ChevronRight,
  TrendingUp,
  ShieldAlert,
  Download,
  Plus,
  Eye,
  FileCheck,
  Send,
  Zap,
  Play,
  X,
  Printer,
  Truck,
  History,
  CreditCard,
  MapPin,
  Calendar,
  ChefHat,
  RefreshCw,
  Trash2
} from 'lucide-react';

/** * INTEGRATION ARCHITECTURE (MOCK):
 * 1. Webhook Listener: Receives Meta API Payload
 * 2. Media Processor: Handles .ogg files for Voice Notes
 * 3. AI Parser: Extracts structured data from natural language
 */

// --- BRANDING CONSTANTS ---
const BRAND_COLOR = "#E87722"; // The Baron Orange
const BRAND_DARK = "#1A1A1A"; // The Baron Black

// Backend API Base URL
const API_BASE = 'http://localhost:3001/api';

// --- TYPES & MOCK DATA SEED ---

const INITIAL_CUSTOMERS = [
  { id: 'c1', name: 'Acme Corp', contact: 'John Doe', phone: '+91 98765 43210', email: 'john@acme.com', address: 'Tech Park, Building 4, Whitefield, Bangalore' },
  { id: 'c2', name: 'Global Solutions', contact: 'Sarah Smith', phone: '+91 98220 11223', email: 'sarah@global.io', address: 'Downtown Plaza, Sector 5, HSR Layout' }
];

const INITIAL_SOURCE_EVENTS = [
  {
    id: 'se1',
    channel: 'WHATSAPP',
    type: 'TEXT',
    sender: 'Vikram Rao',
    phone: '+91 98330 44556',
    raw_text: 'Need 45 Executive Thalis for tomorrow 1pm at Hiranandani. No spice.',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    status: 'PENDING',
    parsed_data: { qty: 45, meal: 'Executive Thali', loc: 'Hiranandani', time: '13:00', date: '2023-11-25' }
  },
  {
    id: 'se2',
    channel: 'WHATSAPP',
    type: 'VOICE',
    sender: 'Anita Desai',
    phone: '+91 99001 88772',
    transcript: 'Hey, this is Anita from Zydus. Can we get 20 sandwich platters for our board meeting at 10am on Friday?',
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    status: 'PROCESSED',
    linked_order_id: 'ord-102'
  }
];

const INITIAL_ORDERS = [
  {
    id: 'ord-101',
    order_number: 'BRN-7742',
    customer_id: 'c1',
    source: 'WEBSITE',
    status: 'DELIVERED',
    delivery_date: '2023-11-24',
    qty: 50,
    amount: 12500,
    invoice_status: 'PENDING',
    created_at: new Date(Date.now() - 86400000).toISOString(),
    duplicate_suspicion: false,
    items: [
      { name: 'Executive Thali', qty: 50, price: 250 }
    ],
    timeline: [
      { status: 'RECEIVED', time: '2023-11-23 10:00 AM', label: 'Order Received' },
      { status: 'CONFIRMED', time: '2023-11-23 10:05 AM', label: 'Auto-Confirmed' },
      { status: 'IN_KITCHEN', time: '2023-11-24 08:00 AM', label: 'Production Started' },
      { status: 'DELIVERED', time: '2023-11-24 12:45 PM', label: 'Handed Over' }
    ]
  },
  {
    id: 'ord-102',
    order_number: 'BRN-7743',
    customer_id: 'c2',
    source: 'WHATSAPP',
    status: 'IN_KITCHEN',
    delivery_date: '2023-11-25',
    qty: 20,
    amount: 8000,
    invoice_status: 'NONE',
    created_at: new Date(Date.now() - 10000000).toISOString(),
    duplicate_suspicion: true,
    items: [
      { name: 'Premium Sandwich Platter', qty: 20, price: 400 }
    ],
    timeline: [
      { status: 'RECEIVED', time: '2023-11-24 11:30 AM', label: 'WhatsApp Voice Extracted' },
      { status: 'VALIDATED', time: '2023-11-24 11:31 AM', label: 'AI Validation Passed' },
      { status: 'IN_KITCHEN', time: '2023-11-25 09:00 AM', label: 'Production Started' }
    ]
  }
];

// --- UTILS ---

const getStatusColor = (status) => {
  const map = {
    'RECEIVED': 'bg-orange-50 text-orange-700 border-orange-100',
    'VALIDATED': 'bg-zinc-50 text-zinc-700 border-zinc-100',
    'CONFIRMED': 'bg-emerald-50 text-emerald-700 border-emerald-100',
    'IN_KITCHEN': 'bg-amber-50 text-amber-700 border-amber-100',
    'DISPATCHED': 'bg-zinc-900 text-white border-zinc-800',
    'DELIVERED': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'CANCELLED': 'bg-slate-100 text-slate-600 border-slate-200'
  };
  return map[status] || 'bg-gray-50 text-gray-600 border-gray-100';
};

// --- COMPONENTS ---

const BaronLogo = () => (
  <div className="flex items-center gap-2">
    <div className="relative w-8 h-8 flex items-center justify-center bg-[#E87722] rounded-sm">
      <span className="text-white font-bold text-xl leading-none" style={{ fontFamily: 'serif' }}>b</span>
    </div>
    <div className="flex flex-col leading-none">
      <span className="text-xl font-bold tracking-tight text-[#E87722]">baron</span>
      <span className="text-[10px] font-black tracking-[0.2em] text-zinc-900 uppercase">AI KITCHEN</span>
    </div>
  </div>
);

const SidebarLink = ({ icon: Icon, label, active, onClick, badge }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-sm font-medium transition-all ${active ? 'bg-[#E87722] text-white shadow-md' : 'text-zinc-500 hover:text-zinc-900 hover:bg-orange-50'
      }`}
  >
    <div className="flex items-center gap-3">
      <Icon className={`w-4 h-4 ${active ? 'text-white' : ''}`} />
      {label}
    </div>
    {badge > 0 && <span className={`px-1.5 py-0.5 text-[10px] rounded-full font-bold ${active ? 'bg-white text-[#E87722]' : 'bg-orange-100 text-[#E87722]'}`}>{badge}</span>}
  </button>
);

const Card = ({ children, title, action, noPadding = false, className = "" }) => (
  <div className={`bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-sm flex flex-col ${className}`}>
    {(title || action) && (
      <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/30 flex-shrink-0">
        <h3 className="text-xs font-black text-zinc-800 uppercase tracking-widest">{title}</h3>
        {action}
      </div>
    )}
    <div className={`${noPadding ? '' : 'p-5'} flex-1`}>{children}</div>
  </div>
);

const Badge = ({ children, className }) => (
  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${className}`}>
    {children}
  </span>
);

// --- MAIN APP COMPONENT ---

export default function App() {
  const [view, setView] = useState('DASHBOARD');
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [events, setEvents] = useState(INITIAL_SOURCE_EVENTS);
  const [customers] = useState(INITIAL_CUSTOMERS);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Inbox state
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractedData, setExtractedData] = useState(null);
  const [selectedMessageId, setSelectedMessageId] = useState(null);
  const [error, setError] = useState(null);
  const [inboxMessages, setInboxMessages] = useState([]);

  const fetchMessages = async () => {
    try {
      const res = await fetch(`${API_BASE}/messages`);
      if (res.ok) {
        const data = await res.json();
        setInboxMessages(data);
      }
    } catch (e) {
      console.error("Failed to fetch messages:", e);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, []);

  const metrics = useMemo(() => {
    const leakageCount = orders.filter(o => o.status === 'DELIVERED' && o.invoice_status === 'PENDING').length;
    const inboxCount = inboxMessages.length;
    const activeKitchen = orders.filter(o => o.status === 'IN_KITCHEN').length;
    return { leakageCount, inboxCount, activeKitchen };
  }, [orders, inboxMessages]);

  const handleExtraction = async (text, id) => {
    setSelectedMessageId(id);
    setIsProcessing(true);
    setExtractedData(null);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/extract`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Extraction failed");
      }

      setExtractedData(data);
    } catch (err) {
      console.error(err);
      setError("AI Extraction failed or backend not running.");
      // Demo Fallback
      setExtractedData({
        customer_name: text.includes('+91') ? "+91 99001 22334" : "Corporate Client",
        delivery_date: new Date().toISOString().split('T')[0],
        delivery_time: "1:30 PM",
        items: [{ name: "Standard Thali", qty: 45, unit_price: 250 }]
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const updateItemQty = (idx, delta) => {
    if (!extractedData) return;
    const items = [...extractedData.items];
    items[idx].qty = Math.max(0, (items[idx].qty || 0) + delta);
    setExtractedData({ ...extractedData, items });
  };

  const confirmOrder = () => {
    if (!extractedData) return;

    let cust = customers.find(c => c.name.toLowerCase() === (extractedData.customer_name || '').toLowerCase());
    const customerId = cust ? cust.id : 'c1';

    const newOrder = {
      id: `ord-${Date.now()}`,
      order_number: `BRN-${Math.floor(1000 + Math.random() * 9000)}`,
      customer_id: customerId,
      source: 'AI_EXTRACTION',
      status: 'CONFIRMED',
      delivery_date: extractedData.delivery_date || new Date().toISOString().split('T')[0],
      qty: extractedData.items.reduce((sum, i) => sum + (i.qty || 0), 0),
      amount: extractedData.items.reduce((sum, i) => sum + ((i.qty || 0) * (i.unit_price || 250)), 0),
      invoice_status: 'NONE',
      created_at: new Date().toISOString(),
      items: extractedData.items.map(i => ({ name: i.name, qty: i.qty || 0, price: i.unit_price || 250 })),
      timeline: [{ status: 'CONFIRMED', time: new Date().toLocaleString(), label: 'AI Order Confirmed' }]
    };

    // Clear message from backend
    if (selectedMessageId) {
      fetch(`${API_BASE}/messages/${selectedMessageId}`, { method: 'DELETE' }).catch(console.error);
    }

    setOrders([newOrder, ...orders]);
    setExtractedData(null);
    setSelectedMessageId(null);
    setView('ORDERS');
    fetchMessages(); // Update inbox
  };

  const handleManualSubmit = (e, formData) => {
    const newOrder = {
      id: `ord-${Date.now()}`,
      order_number: `BRN-${Math.floor(Math.random() * 9000) + 1000}`,
      customer_id: formData.customerId,
      source: 'MANUAL',
      status: 'CONFIRMED',
      delivery_date: formData.date,
      qty: formData.qty,
      amount: formData.qty * 250,
      invoice_status: 'NONE',
      created_at: new Date().toISOString(),
      items: [{ name: formData.item, qty: formData.qty, price: 250 }],
      timeline: [{ status: 'CONFIRMED', time: new Date().toLocaleString(), label: 'Manual Entry Created' }]
    };
    setOrders([newOrder, ...orders]);
    setView('ORDERS');
  };

  const DashboardView = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Today Orders', val: '12', icon: ShoppingCart, color: 'text-[#E87722]', bg: 'bg-orange-50' },
          { label: 'Pending AI Extraction', val: metrics.inboxCount, icon: Zap, color: 'text-zinc-900', bg: 'bg-zinc-100' },
          { label: 'Kitchen Load', val: metrics.activeKitchen, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Billing Risks', val: metrics.leakageCount, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
        ].map((kpi, i) => (
          <div key={i} className="bg-white border border-zinc-200 p-5 rounded-xl flex items-start justify-between shadow-sm">
            <div>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{kpi.label}</p>
              <p className="text-3xl font-black text-zinc-900 mt-1">{kpi.val}</p>
            </div>
            <div className={`p-3 rounded-lg ${kpi.bg} ${kpi.color}`}>
              <kpi.icon className="w-6 h-6" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title="Quick Order Access" action={<button onClick={() => setView('ORDERS')} className="text-[10px] font-black text-[#E87722] uppercase tracking-widest hover:underline">View Repository</button>}>
          <div className="space-y-3">
            {orders.slice(0, 4).map(order => (
              <div key={order.id} className="flex items-center justify-between p-3 bg-zinc-50 rounded-lg hover:bg-zinc-100 transition-all cursor-pointer" onClick={() => { setSelectedOrder(order); setView('ORDER_DETAIL'); }}>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black text-zinc-900 w-16">{order.order_number}</span>
                  <span className="text-xs font-bold text-zinc-600 truncate max-w-[120px]">{customers.find(c => c.id === order.customer_id)?.name}</span>
                </div>
                <Badge className={`${getStatusColor(order.status)} scale-75 origin-right`}>{order.status}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Extraction Status">
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 mb-4 animate-pulse">
              <Zap className="w-6 h-6 fill-current" />
            </div>
            <p className="text-xs font-black text-zinc-900 uppercase tracking-widest">AI Engine Pulse</p>
            <p className="text-[10px] text-zinc-400 font-bold uppercase mt-1 tracking-wider leading-relaxed">Processing 1 incoming channel<br />Latency: 420ms</p>
          </div>
        </Card>
      </div>
    </div>
  );

  const OrdersListView = () => (
    <div className="h-full flex flex-col space-y-4">
      <div className="flex items-center justify-between flex-shrink-0">
        <h2 className="text-2xl font-black text-zinc-900 uppercase tracking-tighter">Order Repository</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setView('MANUAL_ENTRY')}
            className="px-5 py-2.5 bg-[#E87722] text-white text-xs font-black rounded-lg shadow-lg hover:bg-[#d1661d] transition-all uppercase tracking-widest flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Manual Entry
          </button>
        </div>
      </div>

      <Card noPadding title="Active Batches" className="h-full">
        <div className="flex flex-col h-[600px]">
          <div className="overflow-x-auto border-b border-zinc-100">
            <table className="w-full text-left table-fixed min-w-[800px]">
              <thead className="bg-zinc-900 sticky top-0 z-10">
                <tr className="text-[9px] text-zinc-400 uppercase font-black tracking-[0.2em]">
                  <th className="px-6 py-4 w-32">Serial</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4 w-32">Delivery</th>
                  <th className="px-6 py-4 w-24 text-center">Unit</th>
                  <th className="px-6 py-4 w-40">Status</th>
                  <th className="px-6 py-4 w-32 text-right">Invoice</th>
                  <th className="px-6 py-4 w-16"></th>
                </tr>
              </thead>
            </table>
          </div>

          <div className="flex-1 overflow-y-auto overflow-x-auto scrollbar-thin">
            <table className="w-full text-left table-fixed min-w-[800px]">
              <tbody className="divide-y divide-zinc-100">
                {orders.map(order => (
                  <tr key={order.id} className="text-sm hover:bg-orange-50/20 transition-colors group cursor-pointer" onClick={() => { setSelectedOrder(order); setView('ORDER_DETAIL'); }}>
                    <td className="px-6 py-5 font-black text-zinc-900 w-32">{order.order_number}</td>
                    <td className="px-6 py-5 w-auto truncate font-bold text-zinc-800">
                      {customers.find(c => c.id === order.customer_id)?.name}
                    </td>
                    <td className="px-6 py-5 text-zinc-600 font-bold text-xs w-32">
                      {new Date(order.delivery_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                    </td>
                    <td className="px-6 py-5 text-center font-black text-[#E87722] w-24">{order.qty}</td>
                    <td className="px-6 py-5 w-40">
                      <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                    </td>
                    <td className="px-6 py-5 text-right font-black text-zinc-900 w-32">₹{order.amount.toLocaleString()}</td>
                    <td className="px-6 py-5 text-right w-16">
                      <ChevronRight className="w-5 h-5 text-zinc-300 group-hover:text-[#E87722]" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Card>
    </div>
  );

  const OrderDetailView = () => {
    if (!selectedOrder) return null;
    const customer = customers.find(c => c.id === selectedOrder.customer_id);
    const subtotal = selectedOrder.items?.reduce((acc, item) => acc + (item.qty * item.price), 0) || selectedOrder.amount;
    const tax = subtotal * 0.05; // 5% GST
    const total = subtotal + tax;

    const pipeline = ['RECEIVED', 'CONFIRMED', 'IN_KITCHEN', 'DISPATCHED', 'DELIVERED'];
    const currentStep = pipeline.indexOf(selectedOrder.status);

    return (
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setView('ORDERS')}
              className="p-3 bg-zinc-900 text-white rounded-xl shadow-lg hover:bg-black transition-all active:scale-95"
            >
              <ArrowRight className="w-5 h-5 rotate-180" />
            </button>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-3xl font-black text-zinc-900 tracking-tighter uppercase">{selectedOrder.order_number}</h2>
                <Badge className={getStatusColor(selectedOrder.status)}>{selectedOrder.status}</Badge>
              </div>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-1">
                Deployed via <span className="text-[#E87722] font-black">{selectedOrder.source}</span> • Ref ID: {selectedOrder.id.slice(-8)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-zinc-200 text-zinc-600 rounded-lg text-xs font-bold hover:bg-zinc-50 transition-all">
              <Printer className="w-4 h-4" /> KOT Print
            </button>
            <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-zinc-200 text-zinc-600 rounded-lg text-xs font-bold hover:bg-zinc-50 transition-all">
              <Download className="w-4 h-4" /> Invoice
            </button>
            <button className="px-6 py-2.5 bg-zinc-900 text-white text-xs font-black rounded-lg uppercase tracking-widest hover:bg-black transition-all shadow-md">
              Update Status
            </button>
          </div>
        </div>

        <div className="bg-white border border-zinc-100 rounded-2xl p-8 shadow-sm">
          <div className="relative flex justify-between">
            <div className="absolute top-5 left-0 w-full h-[2px] bg-zinc-100 -z-0"></div>
            <div className="absolute top-5 left-0 h-[2px] bg-[#E87722] -z-0 transition-all duration-1000" style={{ width: `${(currentStep / (pipeline.length - 1)) * 100}%` }}></div>

            {pipeline.map((step, idx) => {
              const isActive = idx <= currentStep;
              const isCurrent = idx === currentStep;
              return (
                <div key={step} className="relative z-10 flex flex-col items-center group">
                  <div className={`w-10 h-10 rounded-full border-4 flex items-center justify-center transition-all duration-500 ${isCurrent ? 'bg-[#E87722] border-orange-100 text-white shadow-xl shadow-orange-100' :
                    isActive ? 'bg-[#E87722] border-white text-white' : 'bg-white border-zinc-100 text-zinc-300'
                    }`}>
                    {isActive ? <CheckCircle2 className="w-5 h-5" /> : <div className="w-2 h-2 rounded-full bg-current" />}
                  </div>
                  <span className={`text-[9px] font-black uppercase tracking-tighter mt-3 transition-colors ${isActive ? 'text-zinc-900' : 'text-zinc-300'}`}>
                    {step.replace('_', ' ')}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card title="Order Specifications" noPadding>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] text-zinc-400 uppercase font-black border-b border-zinc-100 bg-zinc-50/50">
                      <th className="px-6 py-4">Product Detail</th>
                      <th className="px-6 py-4 text-center">Qty</th>
                      <th className="px-6 py-4 text-right">Unit Price</th>
                      <th className="px-6 py-4 text-right">Extended</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-50">
                    {(selectedOrder.items || [{ name: 'Item', qty: selectedOrder.qty, price: 250 }]).map((item, i) => (
                      <tr key={i} className="text-sm">
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center text-[#E87722] font-black">
                              <ChefHat className="w-5 h-5" />
                            </div>
                            <span className="font-black text-zinc-900 uppercase tracking-tight">{item.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-center font-bold text-zinc-700">{item.qty}</td>
                        <td className="px-6 py-5 text-right font-medium text-zinc-500">₹{item.price.toFixed(2)}</td>
                        <td className="px-6 py-5 text-right font-black text-zinc-900">₹{(item.qty * item.price).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-6 bg-zinc-50/50 border-t border-zinc-100">
                <div className="flex flex-col items-end space-y-2">
                  <div className="flex justify-between w-64 text-xs font-bold text-zinc-500">
                    <span>SUBTOTAL</span>
                    <span>₹{subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between w-64 text-xs font-bold text-zinc-500">
                    <span>TAX (GST 5%)</span>
                    <span>₹{tax.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between w-64 pt-3 border-t border-zinc-200">
                    <span className="text-xs font-black text-zinc-900 uppercase tracking-widest">Grand Total</span>
                    <span className="text-2xl font-black text-zinc-900 tracking-tighter">₹{total.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card title="Client Dossier">
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-zinc-900 text-[#E87722] flex items-center justify-center font-black text-xl shadow-lg">
                      {customer?.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-md font-black text-zinc-900 uppercase tracking-tighter">{customer?.name}</p>
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{customer?.contact}</p>
                    </div>
                  </div>
                  <div className="space-y-3 pt-4 border-t border-zinc-100">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 text-zinc-300 mt-0.5" />
                      <p className="text-xs font-bold text-zinc-600 leading-relaxed">{customer?.address}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Mail className="w-4 h-4 text-zinc-300" />
                      <p className="text-xs font-bold text-zinc-600">{customer?.email}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <MessageSquare className="w-4 h-4 text-zinc-300" />
                      <p className="text-xs font-bold text-zinc-600">{customer?.phone}</p>
                    </div>
                  </div>
                </div>
              </Card>

              <Card title="Logistics tracking">
                <div className="space-y-6">
                  <div className="p-4 bg-zinc-900 rounded-xl text-white">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-zinc-800 rounded-lg"><Truck className="w-5 h-5 text-[#E87722]" /></div>
                      <div>
                        <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Assigned Unit</p>
                        <p className="text-sm font-bold">Baron Logistics Group B-04</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-[10px] font-black tracking-widest opacity-60">
                        <span>DESTINATION REACH</span>
                        <span>72%</span>
                      </div>
                      <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                        <div className="h-full bg-[#E87722] w-[72%] shadow-[0_0_8px_#E87722]"></div>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center px-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#E87722]" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">ETA</span>
                    </div>
                    <span className="text-xs font-black text-zinc-900 uppercase">{selectedOrder.delivery_date} 12:45 PM</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          <div className="space-y-8">
            <Card title="Baron Audit Trail">
              <div className="space-y-8 py-2">
                {(selectedOrder.timeline || []).map((log, i) => (
                  <div key={i} className="relative pl-6 border-l-2 border-zinc-100 last:border-transparent">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-white border-2 border-[#E87722] flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#E87722]"></div>
                    </div>
                    <div>
                      <p className="text-xs font-black text-zinc-900 uppercase tracking-tight">{log.label}</p>
                      <p className="text-[10px] font-bold text-zinc-400 mt-1 uppercase tracking-widest">{log.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card title="Risk assessment">
              <div className="space-y-4">
                <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="text-[10px] font-black text-emerald-700 uppercase tracking-widest">Inventory Clear</span>
                  </div>
                  <p className="text-[11px] text-emerald-800/70 font-medium">Ingredients allocated from Baron central stock successfully.</p>
                </div>
                {selectedOrder.duplicate_suspicion && (
                  <div className="p-4 bg-orange-50 border border-orange-100 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="w-4 h-4 text-[#E87722]" />
                      <span className="text-[10px] font-black text-[#E87722] uppercase tracking-widest">Duplicate Suspicion</span>
                    </div>
                    <p className="text-[11px] text-orange-800/70 font-medium">AI detected similar request from same client in last 24h. Manual review advised.</p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  const InboxView = () => (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-5xl font-black text-zinc-900 uppercase italic tracking-tighter leading-none">Extraction Inbox</h2>
          <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mt-2">Incoming Feed & AI Sheet Processing</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchMessages} className="px-6 py-3 bg-white border border-zinc-200 rounded-xl text-[11px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-zinc-50 transition-all">
            <RefreshCw className="w-3.5 h-3.5" /> Sync All
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Inbox */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-zinc-100/50 rounded-t-xl p-3 border border-zinc-200 border-b-0">
            <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Pending Feed ({inboxMessages.length})</p>
          </div>
          <div className="border border-zinc-200 rounded-b-xl bg-white divide-y divide-zinc-100 shadow-sm overflow-hidden">
            {inboxMessages.map((msg) => (
              <div
                key={msg.id}
                onClick={() => handleExtraction(msg.text, msg.id)}
                className={`p-5 cursor-pointer transition-all hover:bg-orange-50 group relative ${selectedMessageId === msg.id ? 'bg-orange-50/50' : ''}`}
              >
                {selectedMessageId === msg.id && <div className="absolute inset-y-0 left-0 w-1 bg-[#E87722]"></div>}
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] font-black text-[#E87722] uppercase flex items-center gap-1.5">
                    <MessageSquare className="w-3 h-3" /> {msg.platform}
                  </span>
                  <span className="text-[10px] font-bold text-zinc-300 uppercase">{msg.time}</span>
                </div>
                <p className="text-sm font-black text-zinc-900 uppercase mb-1">{msg.sender}</p>
                <p className="text-xs text-zinc-500 italic">"{msg.text}"</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: AI Sheet */}
        <div className="lg:col-span-8">
          <Card
            title="AI Extraction Sheet"
            className="shadow-xl shadow-orange-100/20"
            noPadding
            action={extractedData && (
              <div className="flex gap-3">
                <button onClick={() => setExtractedData(null)} className="p-2 text-zinc-300 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                <button onClick={confirmOrder} className="bg-[#E87722] text-white text-[10px] font-black uppercase px-6 py-2.5 rounded-lg shadow-lg shadow-orange-200 flex items-center gap-2">
                  Confirm & Send <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          >
            {isProcessing ? (
              <div className="py-24 flex flex-col items-center justify-center space-y-6">
                <div className="w-16 h-16 border-4 border-orange-50 border-t-[#E87722] rounded-full animate-spin"></div>
                <p className="text-[11px] font-black uppercase tracking-[0.3em] text-zinc-400">Analyzing Intent...</p>
              </div>
            ) : extractedData ? (
              <div className="space-y-10 animate-in slide-in-from-bottom-4 duration-500 p-8">
                <div className="flex flex-col md:flex-row justify-between gap-8 border-b border-zinc-100 pb-8">
                  <div className="flex-1">
                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-3">Detected Account</p>
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-zinc-900 rounded-2xl flex items-center justify-center text-white text-2xl font-black italic shadow-lg">
                        {extractedData.customer_name?.[0] || '?'}
                      </div>
                      <div className="flex-1">
                        <input
                          className="text-3xl font-black uppercase w-full bg-transparent focus:outline-none tracking-tighter text-zinc-900"
                          value={extractedData.customer_name || ""}
                          onChange={(e) => setExtractedData({ ...extractedData, customer_name: e.target.value })}
                        />
                        <p className="text-[10px] text-emerald-500 font-black uppercase mt-1 flex items-center gap-1.5">
                          <ShieldAlert className="w-3.5 h-3.5" /> Identity Verified
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col md:items-end gap-3">
                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Delivery Logistics</p>
                    <div className="flex items-center gap-2 bg-zinc-50 border border-zinc-200 px-3 py-2 rounded-xl">
                      <Calendar className="w-4 h-4 text-[#E87722]" />
                      <input type="date" className="text-xs font-black bg-transparent border-none outline-none" value={extractedData.delivery_date || ""} onChange={(e) => setExtractedData({ ...extractedData, delivery_date: e.target.value })} />
                    </div>
                    <div className="flex items-center gap-2 bg-zinc-50 border border-zinc-200 px-3 py-2 rounded-xl">
                      <Clock className="w-4 h-4 text-[#E87722]" />
                      <input type="text" className="text-xs font-black bg-transparent border-none outline-none w-20" value={extractedData.delivery_time || ""} onChange={(e) => setExtractedData({ ...extractedData, delivery_time: e.target.value })} />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="text-[11px] font-black text-zinc-400 uppercase tracking-widest mb-2">Line Items</p>
                  {extractedData.items?.map((item, idx) => (
                    <div key={idx} className="flex flex-col md:flex-row items-center justify-between p-6 bg-zinc-50 border border-zinc-200 rounded-2xl gap-4">
                      <input
                        className="font-black text-lg uppercase bg-transparent w-full focus:outline-none tracking-tight text-zinc-800"
                        value={item.name || ""}
                        onChange={(e) => {
                          const items = [...extractedData.items];
                          items[idx].name = e.target.value;
                          setExtractedData({ ...extractedData, items });
                        }}
                      />
                      <div className="flex items-center gap-10">
                        <div className="flex items-center gap-4 bg-white border border-zinc-200 px-4 py-2 rounded-xl">
                          <button onClick={() => updateItemQty(idx, -1)} className="font-black text-zinc-300 hover:text-zinc-900">-</button>
                          <span className="font-black text-zinc-900 w-8 text-center">{item.qty || 0}</span>
                          <button onClick={() => updateItemQty(idx, 1)} className="font-black text-zinc-300 hover:text-zinc-900">+</button>
                        </div>
                        <div className="text-right min-w-[100px]">
                          <p className="text-lg font-black text-zinc-900">₹{((item.qty || 0) * (item.unit_price || 250)).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-[#18181B] p-8 rounded-[2rem] text-white flex justify-between items-center shadow-2xl">
                  <div>
                    <p className="text-[11px] font-black text-zinc-500 uppercase tracking-[0.2em] mb-1">Total Order Value</p>
                    <p className="text-5xl font-black italic tracking-tighter">
                      ₹{(extractedData.items?.reduce((sum, it) => sum + ((it.qty || 0) * (it.unit_price || 250)), 0) || 0).toLocaleString()}
                    </p>
                  </div>
                  <CheckCircle2 className="w-12 h-12 text-[#E87722] hidden md:block opacity-50" />
                </div>
              </div>
            ) : (
              <div className="py-24 flex flex-col items-center justify-center opacity-20 text-center px-10">
                <FileCheck className="w-12 h-12 mb-8" />
                <p className="text-sm font-black uppercase tracking-[0.3em] max-w-xs">Select a message to trigger AI mapping engine</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );

  const ManualEntryView = () => {
    const [form, setForm] = useState({ customerId: '', qty: '', item: 'Executive Thali', date: '' });
    return (
      <div className="max-w-2xl mx-auto py-4">
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => setView('ORDERS')} className="p-2 bg-zinc-100 rounded-full hover:bg-zinc-200 transition-all"><X className="w-5 h-5" /></button>
          <h2 className="text-2xl font-black text-zinc-900 uppercase tracking-tighter">Manual Order Deployment</h2>
        </div>
        <Card title="Deployment Configuration">
          <form onSubmit={(e) => { e.preventDefault(); handleManualSubmit(e, form); }} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Client Account</label>
                <select required className="w-full px-4 py-3 border border-zinc-200 rounded-xl bg-zinc-50 text-sm focus:ring-2 focus:ring-[#E87722] outline-none" value={form.customerId} onChange={e => setForm({ ...form, customerId: e.target.value })}>
                  <option value="">Select a customer</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Order Volume</label>
                <input required type="number" placeholder="Units" className="w-full px-4 py-3 border border-zinc-200 rounded-xl bg-zinc-50 text-sm focus:ring-2 focus:ring-[#E87722] outline-none" value={form.qty} onChange={e => setForm({ ...form, qty: parseInt(e.target.value) })} />
              </div>
              <div className="space-y-2 col-span-2">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Delivery Timestamp</label>
                <input required type="date" className="w-full px-4 py-3 border border-zinc-200 rounded-xl bg-zinc-50 text-sm focus:ring-2 focus:ring-[#E87722] outline-none" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="w-full py-4 bg-zinc-900 text-white rounded-xl font-black uppercase tracking-widest hover:bg-black transition-all shadow-xl">Activate Order Batch</button>
          </form>
        </Card>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex font-sans text-zinc-900 selection:bg-orange-100">
      <aside className="w-72 border-r border-zinc-200 bg-white flex flex-col hidden md:flex h-screen sticky top-0 overflow-hidden">
        <div className="p-8"><BaronLogo /></div>
        <nav className="flex-1 px-4 space-y-10 mt-6 overflow-y-auto">
          <div>
            <p className="px-3 mb-4 text-[9px] font-black text-zinc-300 uppercase tracking-[0.3em]">Core Console</p>
            <div className="space-y-1">
              <SidebarLink icon={LayoutDashboard} label="Operational View" active={view === 'DASHBOARD'} onClick={() => setView('DASHBOARD')} />
              <SidebarLink icon={Inbox} label="Extraction Inbox" active={view === 'INBOX'} onClick={() => setView('INBOX')} badge={metrics.inboxCount} />
              <SidebarLink icon={ShoppingCart} label="Order Management" active={view === 'ORDERS' || view === 'ORDER_DETAIL' || view === 'MANUAL_ENTRY'} onClick={() => setView('ORDERS')} />
            </div>
          </div>
          <div>
            <p className="px-3 mb-4 text-[9px] font-black text-zinc-300 uppercase tracking-[0.3em]">Integrations</p>
            <div className="space-y-1 opacity-50">
              <SidebarLink icon={Globe} label="Portal Connect" active={false} onClick={() => { }} />
              <SidebarLink icon={MessageSquare} label="Channel Config" active={false} onClick={() => { }} />
            </div>
          </div>
        </nav>
        <div className="p-6 border-t border-zinc-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-zinc-900 flex items-center justify-center text-[#E87722] font-black">B</div>
            <div>
              <p className="text-[10px] font-black uppercase">Command User</p>
              <p className="text-[9px] text-zinc-400 font-bold">OPS_001_ACTIVE</p>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-zinc-100 px-10 flex items-center justify-between z-20">
          <div className="flex items-center gap-4 text-[10px] font-black text-zinc-300 uppercase tracking-[0.2em]">
            <span>Baron Kitchen</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-[#E87722]">{view.replace('_', ' ')}</span>
          </div>
          <div className="flex gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 rounded-lg text-emerald-700 text-[10px] font-black tracking-widest uppercase">
              <Zap className="w-3 h-3 fill-current" /> AI Engine Online
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-10 max-w-[1200px] mx-auto w-full">
          {view === 'DASHBOARD' && <DashboardView />}
          {view === 'INBOX' && <InboxView />}
          {view === 'ORDERS' && <OrdersListView />}
          {view === 'ORDER_DETAIL' && <OrderDetailView />}
          {view === 'MANUAL_ENTRY' && <ManualEntryView />}
        </div>
      </main>

      <style>{`
        .scrollbar-thin::-webkit-scrollbar { width: 5px; height: 5px; }
        .scrollbar-thin::-webkit-scrollbar-track { background: #F9FAFB; }
        .scrollbar-thin::-webkit-scrollbar-thumb { background: #E5E7EB; border-radius: 10px; }
        .scrollbar-thin::-webkit-scrollbar-thumb:hover { background: #D1D5DB; }
      `}</style>
    </div>
  );
}