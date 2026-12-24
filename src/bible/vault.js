// 메시지 본문을 암호로 잠그고 엽니다. 브라우저와 Node에서 함께 씁니다.
//
// 1. 암호를 정하는 사람의 브라우저가 열쇠 한 쌍을 만들고, 비밀 열쇠를 암호로 잠급니다(createCode).
//    나온 "잠금 코드"에는 암호가 없어서 다른 사람에게 보내도 됩니다.
// 2. 잠금 코드만으로 본문을 잠급니다(seal). 여는 것은 암호를 아는 사람만 할 수 있습니다(unlock).
//
// 잠근 파일은 누구나 받을 수 있으므로 안전은 암호의 길이에 달려 있습니다.
const { subtle } = globalThis.crypto;
const random = (size) => crypto.getRandomValues(new Uint8Array(size));
const CURVE = { name: 'ECDH', namedCurve: 'P-256' };
const ROUNDS = 1_000_000;
const PREFIX = 'MSG1.';

const encode = (bytes) => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
const decode = (text) => Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));
const join = (...parts) => new Uint8Array(parts.flatMap((part) => [...part]));

const aes = (bits, use) => subtle.importKey('raw', bits, 'AES-GCM', false, [use]);

async function passwordKey(password, salt, use) {
  const words = new TextEncoder().encode(password.normalize('NFC').trim());
  const base = await subtle.importKey('raw', words, 'PBKDF2', false, ['deriveBits']);
  return aes(await subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ROUNDS }, base, 256), use);
}

// 잠금 코드: salt 16, iv 12, 공개 열쇠 65, 나머지는 잠긴 비밀 열쇠
export async function createCode(password) {
  const pair = await subtle.generateKey(CURVE, true, ['deriveBits']);
  const open = new Uint8Array(await subtle.exportKey('raw', pair.publicKey));
  const secret = await subtle.exportKey('pkcs8', pair.privateKey);
  const salt = random(16);
  const iv = random(12);
  const closed = await subtle.encrypt({ name: 'AES-GCM', iv, additionalData: open }, await passwordKey(password, salt, 'encrypt'), secret);
  return PREFIX + encode(join(salt, iv, open, new Uint8Array(closed)));
}

function readCode(code) {
  const text = code.replace(/\s/g, '');
  if (!text.startsWith(PREFIX)) throw new Error('잠금 코드가 아닙니다');
  const bytes = decode(text.slice(PREFIX.length));
  if (bytes.length < 200) throw new Error('잠금 코드가 잘렸습니다');
  return { salt: bytes.slice(0, 16), iv: bytes.slice(16, 28), open: bytes.slice(28, 93), closed: bytes.slice(93) };
}

async function sharedBits(privateKey, publicBytes, both) {
  const publicKey = await subtle.importKey('raw', publicBytes, CURVE, false, []);
  const shared = await subtle.deriveBits({ name: 'ECDH', public: publicKey }, privateKey, 256);
  const base = await subtle.importKey('raw', shared, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: both, info: new TextEncoder().encode('ai-web message') }, base, 256));
}

// 돌려주는 lock은 공개해도 되는 값이고, data는 잠긴 본문입니다.
export async function seal(code, bytes) {
  const { open } = readCode(code);
  const pair = await subtle.generateKey(CURVE, true, ['deriveBits']);
  const sender = new Uint8Array(await subtle.exportKey('raw', pair.publicKey));
  const key = await aes(await sharedBits(pair.privateKey, open, join(sender, open)), 'encrypt');
  const iv = random(12);
  const data = new Uint8Array(await subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes));
  return { lock: { code: code.replace(/\s/g, ''), sender: encode(sender), iv: encode(iv) }, data };
}

// 암호가 맞으면 본문 열쇠, 틀리면 null
export async function unlock(lock, password) {
  const { salt, iv, open, closed } = readCode(lock.code);
  const key = await passwordKey(password, salt, 'decrypt');
  let secret;
  try { secret = await subtle.decrypt({ name: 'AES-GCM', iv, additionalData: open }, key, closed); } catch { return null; }
  const privateKey = await subtle.importKey('pkcs8', secret, CURVE, false, ['deriveBits']);
  const sender = decode(lock.sender);
  return encode(await sharedBits(privateKey, sender, join(sender, open)));
}

export async function decrypt(lock, contentKey, data) {
  return new Uint8Array(await subtle.decrypt({ name: 'AES-GCM', iv: decode(lock.iv) }, await aes(decode(contentKey), 'decrypt'), data));
}
