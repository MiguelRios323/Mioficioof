import {
  auth,
  firestoreDb,
  googleProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signOut,
  onAuthStateChanged,
  doc,
  getDoc,
  setDoc
} from "./firebase-config.js";

let recaptchaVerifierInstance = null;
let confirmationResultRef = null;

// Iniciar sesión con Google
export async function loginConGoogle() {
  return await signInWithPopup(auth, googleProvider);
}

// Registrar o iniciar con Email y Contraseña
export async function registrarConEmail(email, password) {
  return await createUserWithEmailAndPassword(auth, email, password);
}

export async function loginConEmail(email, password) {
  return await signInWithEmailAndPassword(auth, email, password);
}

// Iniciar sesión con Celular (formato internacional: +549...)
export async function enviarCodigoSMS(telefonoE164, recaptchaContainerId = "recaptcha-container") {
  if (!recaptchaVerifierInstance) {
    recaptchaVerifierInstance = new RecaptchaVerifier(auth, recaptchaContainerId, {
      size: "normal"
    });
  }
  confirmationResultRef = await signInWithPhoneNumber(auth, telefonoE164, recaptchaVerifierInstance);
  return confirmationResultRef;
}

export async function confirmarCodigoSMS(codigoSMS) {
  if (!confirmationResultRef) {
    throw new Error("Primero solicitá el código SMS.");
  }
  return await confirmationResultRef.confirm(codigoSMS);
}

// Cerrar sesión
export async function cerrarSesionFirebase() {
  return await signOut(auth);
}

// Guardar toda la base de datos de MiOficio en Firestore
export async function guardarBaseEnFirestore(uid, datosApp) {
  if (!uid) return;
  const ref = doc(firestoreDb, "usuarios", uid, "appData", "mioficio");
  const copiaLimpia = JSON.parse(JSON.stringify(datosApp));
  await setDoc(ref, {
    ...copiaLimpia,
    actualizadoEn: new Date().toISOString()
  }, { merge: true });
}

// Cargar toda la base de datos del usuario desde Firestore
export async function cargarBaseDesdeFirestore(uid) {
  if (!uid) return null;
  const ref = doc(firestoreDb, "usuarios", uid, "appData", "mioficio");
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}

// Escuchar cambios de sesión automáticamente
export function observarSesion(callback) {
  return onAuthStateChanged(auth, callback);
}