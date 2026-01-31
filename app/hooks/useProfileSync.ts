"use client";

import { useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";

export function useProfileSync() {
    useEffect(() => {
        const syncProfile = async () => {
            const { data: { session } } = await supabase.auth.getSession();

            if (session?.user) {
                const user = session.user;

                // Check if profile exists
                const { data: profile } = await supabase
                    .from("profiles")
                    .select("id")
                    .eq("id", user.id)
                    .single();

                if (!profile) {
                    // Create new profile
                    await supabase.from("profiles").insert({
                        id: user.id,
                        email: user.email,
                        full_name: user.user_metadata.full_name || user.user_metadata.name || "",
                        avatar_url: user.user_metadata.avatar_url || user.user_metadata.picture || "",
                        is_admin: false,
                        created_at: new Date().toISOString(),
                    });
                }
            }
        };

        // Run on mount
        syncProfile();

        // Listen for auth changes (e.g. login)
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === "SIGNED_IN" && session) {
                syncProfile();
            }
        });

        return () => {
            subscription.unsubscribe();
        };
    }, []);
}
