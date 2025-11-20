export const buildRedirectUrl = (
  target: string,
  params: Record<string, string>,
) => {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, value);
    }
  });

  const separator = target.includes('?') ? '&' : '?';
  const query = searchParams.toString();

  return query ? `${target}${separator}${query}` : target;
};
