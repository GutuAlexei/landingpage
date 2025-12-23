const ROLE_HOME: Record<string, string> = {
	client: '/portal/candidate',
	specialist: '/portal/worker',
	admin: '/dashboard',
};

export function getRoleHome(role: string | null | undefined) {
	if (!role) return ROLE_HOME.client;
	return ROLE_HOME[role] ?? ROLE_HOME.client;
}

export { ROLE_HOME };
