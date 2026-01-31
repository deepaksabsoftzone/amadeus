"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Session } from "@supabase/supabase-js";

export default function AuthButton() {
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // 1. Get initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setLoading(false);
        });

        // 2. Listen for auth changes
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    const handleLogin = async () => {
        await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: `${window.location.origin}/`,
            },
        });
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
    };

    if (loading) {
        return <div className="w-24 h-8 rounded-full bg-white/20 animate-pulse"></div>;
    }

    return (
        <div className="flex items-center gap-3">
            {session ? (
                <>
                    <span className="text-white text-xs font-medium hidden lg:block">
                        {session.user.email}
                    </span>
                    <button
                        onClick={handleLogout}
                        className="text-xs font-bold uppercase tracking-wide text-white hover:text-blue-300 transition-colors"
                    >
                        Logout
                    </button>
                </>
            ) : (
                <button
                    onClick={handleLogin}
                    className="bg-gradient-to-r from-blue-500 to-blue-600 px-4 py-1 rounded-full cursor-pointer shadow-lg border border-white/20 text-white text-xs font-bold uppercase hover:scale-105 transition-transform active:scale-95"
                >
                    Login / Signup
                </button>
            )}
        </div>
    );
}
