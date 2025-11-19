const store = new Map<string, { code: string; expire: number }>();

const gen = () => Math.floor(100000 + Math.random() * 900000).toString();

export const sendOtp = (phone: string) => {
  const code = gen();
  const expire = Date.now() + 5 * 60 * 1000;
  store.set(phone, { code, expire });
  return { success: true, code };
};

export const verifyOtp = (phone: string, code: string) => {
  const entry = store.get(phone);
  if (!entry) return false;
  if (Date.now() > entry.expire) return false;
  return entry.code === code;
};

export const clearOtp = (phone: string) => store.delete(phone);