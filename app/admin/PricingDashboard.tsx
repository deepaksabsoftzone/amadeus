"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { PricingSettings, MarkupType } from "@/lib/pricing";

export default function PricingDashboard() {
    const [settings, setSettings] = useState<PricingSettings | null>(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    // Form state
    const [markupType, setMarkupType] = useState<MarkupType>('percentage');
    const [markupValue, setMarkupValue] = useState<number>(0);

    useEffect(() => {
        fetchSettings();
    }, []);

    async function fetchSettings() {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('pricing_settings')
                .select('*')
                .single(); // Assuming single row

            if (error) {
                console.error('Error fetching pricing settings:', error);
                // If no row exists, we might want to initialize state or handle it
                if (error.code === 'PGRST116') {
                    // specific error for no rows returned by single()
                    console.log("No settings found, please create one in DB or handle creation here.");
                }
            } else if (data) {
                setSettings(data);
                setMarkupType(data.markup_type);
                setMarkupValue(data.markup_value);
            }
        } catch (err) {
            console.error('Unexpected error:', err);
        } finally {
            setLoading(false);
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
                // If it's a new setup, insert it
                const result = await supabase
                    .from('pricing_settings')
                    .insert([updateData]);
                error = result.error;
            }

            if (error) {
                throw error;
            }

            setMessage("Settings updated successfully!");
            // Re-fetch to confirm sync
            await fetchSettings();
        } catch (err: any) {
            console.error('Error updating settings:', err);
            setMessage(`Error: ${err.message || "Failed to update"}`);
        } finally {
            setUpdating(false);
        }
    }

    if (loading) return (
        <div className="flex items-center justify-center p-12">
            <div className="w-6 h-6 border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
        </div>
    );

    return (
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
    );
}
