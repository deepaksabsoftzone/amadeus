"use client";

import { useAuth } from "../context/AuthContext";
import { supabase } from "@/lib/supabaseClient";

export default function AuthButton() {
    const { session, loading, signOut } = useAuth();

    const handleLogin = async () => {
        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: "google",
                options: {
                    redirectTo: `${window.location.origin}/auth/callback`,
                },
            });
            if (error) throw error;
        } catch (error: any) {
            // Ignore AbortError and CanceledError which happen on redirect
            if (error.name === 'AbortError' || error.name === 'CanceledError' || error.message === 'canceled') {
                return;
            }
            console.error("Login Error:", error);
        }
    };

    if (loading) {
        // Use a more visible color for the skeleton to ensure it's seen against light/mixed backgrounds
        return <div className="w-24 h-8 rounded-full bg-gray-300/50 animate-pulse relative z-50"></div>;
    }

    return (
        <div className="flex items-center gap-3 relative z-50">
            {session ? (
                <>
                    <div className="flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full border border-white/20">
                        {/* Avatar or Initials */}
                        {session.user.user_metadata.avatar_url ? (
                            <img
                                src={session.user.user_metadata.avatar_url}
                                alt="User"
                                className="w-6 h-6 rounded-full border border-white/50"
                            />
                        ) : (
                            <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-[10px] text-white font-bold border border-white/50">
                                {session.user.email?.charAt(0).toUpperCase()}
                            </div>
                        )}
                        <span className="text-white text-xs font-medium hidden lg:block text-shadow-sm">
                            {session.user.user_metadata.full_name || session.user.email?.split('@')[0]}
                        </span>
                    </div>

                    <button
                        onClick={signOut}
                        className="text-white text-xs font-bold uppercase tracking-wide hover:text-blue-300 transition-colors drop-shadow-md"
                    >
                        Logout
                    </button>
                </>
            ) : (
                <button
                    onClick={handleLogin}
                    className="bg-white text-blue-600 px-4 py-1.5 rounded-full cursor-pointer shadow-lg hover:shadow-xl hover:bg-blue-50 transition-all active:scale-95 text-xs font-black uppercase tracking-wide flex items-center gap-2"
                >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                        <path fill="currentColor" d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z" />
                    </svg>
                    Login with Google
                </button>
            )}
        </div>
    );
}
