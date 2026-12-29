/** Paseo 0.23 refuses this account the plugin's calls: only an owner of the host may make them. `error`: Paseo's words; it gives a plugin no code. */
export const isDenied = (error: string | null | undefined): boolean => /Session is not authorized for /.test(error ?? "");
