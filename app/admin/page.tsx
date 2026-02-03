"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";
import { supabase } from "@/lib/supabaseClient";
import { PricingSettings, MarkupType } from "@/lib/pricing";
import {
    LayoutDashboard,
    Ticket,
    BarChart3,
    Settings,
    LogOut,
    Activity,
    DollarSign,
    Users
} from "lucide-react";

export default function AdminPage() {
    // Auth State
    const { user, isAdmin, loading: authLoading, signOut } = useAuth();
    const router = useRouter();

    // Dashboard UI State
    const [activeTab, setActiveTab] = useState('dashboard');

    // Pricing Logic State
    const [settings, setSettings] = useState<PricingSettings | null>(null);
    const [loadingSettings, setLoadingSettings] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    // Form State
    const [markupType, setMarkupType] = useState<MarkupType>('percentage');
    const [markupValue, setMarkupValue] = useState<number>(0);

    // Auth Check Effect
    useEffect(() => {
        if (!authLoading) {
            if (!user || !isAdmin) {
                router.push("/");
            }
        }
    }, [user, isAdmin, authLoading, router]);

    // Fetch Settings Effect
    useEffect(() => {
        if (isAdmin) {
            fetchSettings();
        }
    }, [isAdmin]);

    async function fetchSettings() {
        setLoadingSettings(true);
        try {
            const { data, error } = await supabase
                .from('pricing_settings')
                .select('*')
                .single();

            if (error) {
                if (error.code !== 'PGRST116') {
                    console.error('Error fetching settings:', error);
                }
            } else if (data) {
                setSettings(data);
                setMarkupType(data.markup_type);
                setMarkupValue(data.markup_value);
            }
        } catch (err) {
            console.error('Unexpected error:', err);
        } finally {
            setLoadingSettings(false);
        }
    }

    async function handleUpdate(e: React.FormEvent) {
        e.preventDefault();
        setUpdating(true);
        setMessage(null);

        try {
            const updateData = {
                markup_type: markupType,
                markup_value: markupValue,
            };

            let error;

            if (settings?.id) {
                const result = await supabase
                    .from('pricing_settings')
                    .update(updateData)
                    .eq('id', settings.id);
                error = result.error;
            } else {
                const result = await supabase
                    .from('pricing_settings')
                    .insert([updateData]);
                error = result.error;
            }

            if (error) throw error;

            setMessage("Settings updated successfully!");
            await fetchSettings();
        } catch (err: any) {
            console.error('Error updating:', err);
            setMessage(`Error: ${err.message || "Failed to update"}`);
        } finally {
            setUpdating(false);
        }
    }

    // --- RENDER HELPERS ---

    const SidebarLink = ({ icon: Icon, label, id }: { icon: any, label: string, id: string }) => (
        <button
            onClick={() => setActiveTab(id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${activeTab === id
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                }`}
        >
            <Icon size={20} className={activeTab === id ? 'stroke-[2.5px]' : 'stroke-2'} />
            <span className="font-semibold text-sm">{label}</span>
        </button>
    );

    const StatCard = ({ label, value, icon: Icon, trend }: { label: string, value: string, icon: any, trend: string }) => (
        <div className="bg-white/70 backdrop-blur-xl border border-slate-200/60 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-blue-50 rounded-xl">
                    <Icon className="text-blue-600" size={24} />
                </div>
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">{trend}</span>
            </div>
            <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-1">{label}</h3>
            <p className="text-2xl font-black text-slate-900">{value}</p>
        </div>
    );

    // --- MAIN RENDER ---

    if (authLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-50">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-500 font-medium">Verifying admin access...</p>
                </div>
            </div>
        );
    }

    if (!isAdmin) return null;

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Sidebar */}
            <aside className="w-72 bg-white border-r border-slate-200 fixed h-full hidden lg:flex flex-col p-6 z-20">
                <div className="mb-10 px-2">
                    <h1 className="text-2xl font-black tracking-tighter italic text-slate-900">
                        AMADEUS <span className="text-blue-600">ADMIN</span>
                    </h1>
                </div>

                <nav className="flex-1 space-y-2">
                    <SidebarLink icon={LayoutDashboard} label="Dashboard" id="dashboard" />
                    <SidebarLink icon={Ticket} label="Bookings" id="bookings" />
                    <SidebarLink icon={BarChart3} label="Analytics" id="analytics" />
                    <SidebarLink icon={Settings} label="Settings" id="settings" />
                </nav>

                <div className="pt-6 border-t border-slate-100">
                    <div className="flex items-center gap-3 px-4 py-3 mb-2">
                        <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center">
                            <span className="font-bold text-xs text-slate-600">
                                {user?.email?.charAt(0).toUpperCase()}
                            </span>
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <p className="text-sm font-bold text-slate-900 truncate">{user?.email}</p>
                            <p className="text-xs text-slate-500">Super Admin</p>
                        </div>
                    </div>
                    <button
                        onClick={signOut}
                        className="w-full flex items-center gap-3 px-4 py-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors text-sm font-semibold"
                    >
                        <LogOut size={18} />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 lg:ml-72 p-8 lg:p-12">
                <header className="flex justify-between items-center mb-10">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900">Overview</h2>
                        <p className="text-slate-500">Welcome back, {user?.email?.split('@')[0]}.</p>
                    </div>
                </header>

                <div className="space-y-8">
                    {/* Stats Row */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <StatCard label="Total Revenue" value="$124,592" icon={DollarSign} trend="+12.5%" />
                        <StatCard label="Active Users" value="8,549" icon={Users} trend="+4.2%" />
                        <StatCard label="System Health" value="99.9%" icon={Activity} trend="Stable" />
                    </div>

                    {/* Dashboard Content */}
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                        <div className="xl:col-span-2 space-y-6">
                            {/* Revenue Control Card */}
                            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900">Revenue Control</h3>
                                        <p className="text-sm text-slate-500">Adjust global flight pricing markups.</p>
                                    </div>
                                    <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                                        Active
                                    </div>
                                </div>

                                <div className="p-6">
                                    {loadingSettings ? (
                                        <div className="flex items-center justify-center p-12">
                                            <div className="w-6 h-6 border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
                                        </div>
                                    ) : (
                                        <div className="max-w-xl">
                                            <form onSubmit={handleUpdate} className="space-y-6">
                                                <div className="grid grid-cols-2 gap-6">
                                                    <div>
                                                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Markup Type</label>
                                                        <div className="relative">
                                                            <select
                                                                value={markupType}
                                                                onChange={(e) => setMarkupType(e.target.value as MarkupType)}
                                                                className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent block p-3 font-medium transition-shadow hover:border-slate-300"
                                                            >
                                                                <option value="percentage">Percentage (%)</option>
                                                                <option value="fixed">Fixed Amount</option>
                                                            </select>
                                                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                                                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
                                                            {markupType === 'percentage' ? 'Value (%)' : 'Amount ($)'}
                                                        </label>
                                                        <input
                                                            type="number"
                                                            value={markupValue === 0 ? '' : markupValue}
                                                            onChange={(e) => {
                                                                const val = parseFloat(e.target.value);
                                                                setMarkupValue(isNaN(val) ? 0 : val);
                                                            }}
                                                            className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent block p-3 font-bold transition-shadow hover:border-slate-300"
                                                            min="0"
                                                            step="0.01"
                                                            placeholder="0.00"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="bg-blue-50/50 rounded-xl p-4 border border-blue-100 flex justify-between items-center">
                                                    <span className="text-sm font-medium text-slate-600">Simulated Result (Base 100)</span>
                                                    <span className="text-lg font-black text-blue-600">
                                                        {markupType === 'percentage'
                                                            ? (100 + (100 * markupValue / 100)).toFixed(2)
                                                            : (100 + markupValue).toFixed(2)}
                                                    </span>
                                                </div>

                                                <div className="pt-2">
                                                    <button
                                                        type="submit"
                                                        disabled={updating}
                                                        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
                                                    >
                                                        {updating ? (
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                                                <span>Updating...</span>
                                                            </div>
                                                        ) : 'Save Changes'}
                                                    </button>
                                                </div>

                                                {message && (
                                                    <div className={`p-3 rounded-lg text-sm font-medium text-center animate-in fade-in slide-in-from-top-2 ${message.includes('Error')
                                                        ? 'bg-red-50 text-red-600 border border-red-100'
                                                        : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                                                        }`}>
                                                        {message}
                                                    </div>
                                                )}
                                            </form>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Side Panel */}
                        <div className="space-y-6">
                            <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 text-white shadow-xl">
                                <h3 className="font-bold text-lg mb-2">Pro Tips</h3>
                                <p className="text-slate-300 text-sm mb-4">
                                    Percentage markups automatically adjust with flight base fares. Fixed markups stay constant regardless of the ticket price.
                                </p>
                                <button className="text-xs font-bold uppercase tracking-wide bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors">
                                    Read Documentation
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
