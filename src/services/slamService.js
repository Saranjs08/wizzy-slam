import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { auth, db, isFirebaseConfigured } from '../firebase/config';

const LOCAL_SUBMISSIONS_KEY = 'wizzys_slam_submissions_v2';
const OWNER_DEMO_PIN = import.meta.env.VITE_OWNER_PIN || 'WIZZY2026';

// Reveal & submission cutoff: Jan 3, 2027 at 6:00 PM IST (12:30 UTC)
export const REVEAL_TIMESTAMP_ISO = '2027-01-03T18:00:00+05:30';
export const REVEAL_MS = new Date(REVEAL_TIMESTAMP_ISO).getTime();

export function isRevealUnlocked() {
  return Date.now() >= REVEAL_MS;
}

function getSeedSubmissions() {
  return [
    {
      id: 'seed-arjun',
      friendName: 'Arjun',
      normalizedName: 'arjun',
      editCode: 'WIZ-1042',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      publicConsent: true,
      approvedForPublicWall: true,
      signature: 'Arjun (Bench Partner)',
      selectedReactions: {
        vadivelu: 'Enna kodumai sir idhu!',
        vivek: 'Think pannunga boss!',
        soori: 'Annae! Enna annae nadakkudhu inga?',
      },
      answers: {
        p1_name: 'Arjun',
        p1_nickname: 'Machan',
        p1_how_know: 'College CSE gang from Day 1',
        p1_first_meet: '1st Year Canteen',
        p1_how_long: '4 Years',
        p1_funny_title: 'Official Attendance Proxy Specialist',
        p2_first_impression: 'Romba innocent-ah irundha... aana 2nd week-la unmai therinjiduchu!',
        p2_now_impression: '100% loyal friend and full-time comedy piece.',
        p2_three_words: 'Loyal, Chaotic, Hilarious',
        p2_first_thought: 'Tea kadai & late-night plans!',
        p2_strength: 'Always there when a friend is in trouble.',
        p2_weakness: 'Snoozing 15 alarms and still coming late.',
        p2_different: 'You make every boring lecture feel like a comedy show.',
        p2_like: 'Your pure heart and instant jokes.',
        p2_dislike: 'Taking 3 hours to reply to a 2-word text.',
        p2_new_nickname: 'Alarm King Wizzy',
        p3_politician: 'Free samosa and 4-day weekend declare pannuva!',
        p3_character: 'Nesamani — always stuck in unexpected comedy!',
        p3_stupid_reaction: 'Enna kodumai sir idhu!',
        p3_title: 'Vandhu Nikkura Veerabagu',
        p3_caught_dialogue: 'Aahaan... idhellam nambura maari irukka?',
        p3_vadivelu_moment: 'Walking confidently into the wrong classroom and sitting in the front bench!',
        p4_speech: 'Half the crowd will sleep, other half will ask for meme templates.',
        p4_social_habit: 'Sending voice notes that are longer than podcasts.',
        p4_brain_update: 'Fix "Reply On Time v2.0" bug.',
        p4_advice: 'Think pannunga boss! Konjam seekiram thoongunga.',
        p4_ceo: 'Company canteen will have better funding than R&D.',
        p4_intelligent_roast: 'Un brain-la Wi-Fi irukku, aana password marandhutta!',
        p5_fight: 'First nee dhan oduva, apram naan unna theduven!',
        p5_famous: 'Enakku onnum puriyala boss!',
        p5_hero: 'Slow motion-la nadandhu poi step-la slip aaguva!',
        p5_surprise_test: 'Naan enna paavam panninen?',
        p5_funniest_situation: 'Hosting a serious seminar and accidentally playing a Vadivelu ringtone.',
        p5_soori_title: 'Innocent Superstar',
        p6_one_sentence: 'Google Maps kooda un life-ah paathu "Recalculating" nu sollum!',
        p6_irritating_habit: 'Saying "5 mins-la varen" when you haven\'t even woken up.',
        p6_biggest_mokka: 'That physics pun during exam revision.',
        p6_makes_laugh: 'Your dramatic storytelling with sound effects.',
        p6_deserved_nickname: 'Buffer King',
        p6_movie_title: 'Boss Engira Wizzy',
        p6_change: 'Nothing much, just wake up on time machi!',
        p6_dialogue: 'Chance eh illa!',
        p7_fav_memory: 'Our spontaneous midnight bike ride for tea after semester exams.',
        p7_funniest_moment: 'Laughing uncontrollably during viva while trying to look serious.',
        p7_helped: 'Helped me finish my project submission at 2 AM without complaining.',
        p7_never_forget: 'Cultural fest backstage chaos.',
        p7_before_college: 'One epic road trip with the whole gang!',
        p7_smile_memory: 'Every rainy evening in the college corridor.',
        p8_one_word: 'Legend',
        p9_five_years: 'Leading a cool tech team and still cracking mokka jokes.',
        p9_successful: '100% Yes!',
        p9_profession: 'Product Architect / Part-time Standup Comedian',
        p9_achievement: 'Building something huge that makes us all proud.',
        p9_person: 'Same golden heart with a bigger wallet (for treats!).',
        p9_prediction: 'You will be the richest and funniest guy in our alumni group.',
        p10_never_told: 'Honestly, college wouldn\'t have been half as fun without you.',
        p10_say_to_me: 'Stay the same crazy, kind soul forever!',
        p10_apologise: 'Sorry for eating your snacks without asking!',
        p10_life_lesson: 'Never lose your humour even on tough days.',
        p10_heartfelt: 'Thank you for being a brother from another mother, Wizzy!',
        p10_friendship_one_sentence: 'One brain cell shared by two idiots, zero regrets!',
      },
      rapidFire: {
        rf_1: 'Comedy',
        rf_2: 'Innocent',
        rf_3: 'Comedian',
        rf_4: 'Sleep',
        rf_5: 'Happiness',
        rf_6: 'Extrovert',
        rf_7: 'Vadivelu',
        rf_8: 'Soori',
        rf_9: 'Tea',
      },
      photoDataUrl: null,
    },
    {
      id: 'seed-priya',
      friendName: 'Priya',
      normalizedName: 'priya',
      editCode: 'WIZ-2088',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      publicConsent: true,
      approvedForPublicWall: true,
      signature: 'Priya ✨',
      selectedReactions: {
        vadivelu: 'Vera level la irukkiye!',
        vivek: 'Arivu irukku... aana enga irukku?',
        soori: 'Naan enna paavam panninen?',
      },
      answers: {
        p1_name: 'Priya',
        p1_nickname: 'Pops',
        p1_how_know: 'Project Team & Bestie',
        p1_first_meet: 'Lab practicals',
        p1_how_long: '3 Years',
        p1_funny_title: 'Chief Roast Officer',
        p2_first_impression: 'Thought you were super studious... biggest scam of the century!',
        p2_now_impression: 'My go-to person for laughs and real advice.',
        p2_three_words: 'Witty, Caring, Unpredictable',
        p2_first_thought: 'Non-stop memes and Tamil dialogues!',
        p2_strength: 'Making everyone around you feel comfortable.',
        p2_weakness: 'Can\'t resist biryani or a good roast.',
        p2_different: 'You remember small details about your friends.',
        p2_like: 'Always hyping people up!',
        p2_dislike: 'Overthinking silly things.',
        p2_new_nickname: 'Meme Minister',
        p6_one_sentence: 'You bring 100% drama to a 10% situation!',
        p6_movie_title: 'Enna Kodumai Sir Idhu',
        p7_fav_memory: 'Celebrating your birthday with a surprise cake in the lab.',
        p8_one_word: 'Gem',
        p9_five_years: 'Doing something creative and traveling the world.',
        p10_heartfelt: 'Always cheering for your success, Wizzy!',
        p10_friendship_one_sentence: 'Endless laughter, zero filter, pure bond.',
      },
      rapidFire: {
        rf_1: 'Comedy',
        rf_2: 'Intelligent',
        rf_3: 'Hero',
        rf_4: 'Sleep',
        rf_5: 'Happiness',
        rf_6: 'Extrovert',
        rf_7: 'Vivek',
        rf_8: 'Santhanam',
        rf_9: 'Coffee',
      },
      photoDataUrl: null,
    },
  ];
}

function loadLocalSubmissions() {
  const raw = localStorage.getItem(LOCAL_SUBMISSIONS_KEY);
  if (!raw) {
    const seeded = getSeedSubmissions();
    localStorage.setItem(LOCAL_SUBMISSIONS_KEY, JSON.stringify(seeded));
    return seeded;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveLocalSubmissions(list) {
  localStorage.setItem(LOCAL_SUBMISSIONS_KEY, JSON.stringify(list));
}

export function normalizeName(name) {
  return (name || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function generateEditCode() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `WIZ-${num}`;
}

export async function fileToCompressedDataUrl(file, maxWidth = 600) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = Math.min(maxWidth, img.width);
        let height = Math.round((img.height * width) / img.width);
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        // Adaptively compress so base64 stays well under Firestore's 1MB limit
        let quality = 0.75;
        let dataUrl = '';
        for (let attempt = 0; attempt < 4; attempt++) {
          canvas.width = width;
          canvas.height = height;
          ctx.drawImage(img, 0, 0, width, height);
          dataUrl = canvas.toDataURL('image/jpeg', quality);
          if (dataUrl.length <= 450000) break;
          quality = Math.max(0.4, quality - 0.15);
          width = Math.round(width * 0.8);
          height = Math.round(height * 0.8);
        }
        resolve(dataUrl);
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function getSlamStats() {
  const nowMs = Date.now();
  const remainingMs = Math.max(0, REVEAL_MS - nowMs);
  const daysRemaining = Math.ceil(remainingMs / (24 * 60 * 60 * 1000));
  const isClosed = nowMs >= REVEAL_MS;

  let submissions = [];
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(collection(db, 'slam_public_stats'));
      submissions = snap.docs.map((d) => d.data());
    } catch {
      submissions = loadLocalSubmissions();
    }
  } else {
    submissions = loadLocalSubmissions();
  }

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayCount = submissions.filter(
    (s) => (s.createdAt || '').slice(0, 10) === todayStr
  ).length;

  return {
    totalCompleted: submissions.length,
    todayCount,
    daysRemaining,
    endMs: REVEAL_MS,
    isClosed,
    isRevealed: isClosed,
    revealDateLabel: 'Jan 3, 6:00 PM IST',
  };
}

export async function checkDuplicateFriendName(friendName) {
  const norm = normalizeName(friendName);
  if (!norm) return false;

  if (isFirebaseConfigured && db) {
    try {
      const q = query(
        collection(db, 'slam_submissions'),
        where('normalizedName', '==', norm)
      );
      const snap = await getDocs(q);
      return !snap.empty;
    } catch {
      // Reads on slam_submissions are locked until Jan 3, 6:00 PM IST
      return false;
    }
  }

  const list = loadLocalSubmissions();
  return list.some((item) => item.normalizedName === norm);
}

export async function submitSlamBook(payload, photoFile) {
  const stats = await getSlamStats();
  if (stats.isClosed) {
    throw new Error('Submissions closed on Jan 3 at 6:00 PM! All memories are now revealed.');
  }

  const norm = normalizeName(payload.friendName);
  const isDup = await checkDuplicateFriendName(payload.friendName);
  if (isDup) {
    throw new Error(
      `"${payload.friendName}" already submitted a slam book! Use your Edit Code on the home page to update your entry.`
    );
  }

  const editCode = generateEditCode();
  const id = `slam-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  let photoUrl = payload.photoDataUrl || null;

  if (photoFile) {
    photoUrl = await fileToCompressedDataUrl(photoFile, 600);
  }

  const record = {
    id,
    friendName: payload.friendName.trim(),
    normalizedName: norm,
    editCode,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    publicConsent: Boolean(payload.publicConsent),
    approvedForPublicWall: false,
    signature: payload.signature || payload.friendName.trim(),
    selectedReactions: payload.selectedReactions || {},
    answers: payload.answers || {},
    rapidFire: payload.rapidFire || {},
    photoDataUrl: photoUrl,
  };

  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'slam_submissions', id), {
      ...record,
      serverCreatedAt: serverTimestamp(),
    });
    try {
      await setDoc(doc(db, 'slam_public_stats', id), {
        createdAt: record.createdAt,
      });
    } catch {
      // Non-fatal if stats counter write fails
    }
  } else {
    const list = loadLocalSubmissions();
    list.unshift(record);
    saveLocalSubmissions(list);
  }

  return record;
}

export async function findSubmissionForEdit(friendName, editCode) {
  const norm = normalizeName(friendName);
  const code = (editCode || '').trim().toUpperCase();

  if (isFirebaseConfigured && db) {
    const q = query(
      collection(db, 'slam_submissions'),
      where('normalizedName', '==', norm),
      where('editCode', '==', code)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return snap.docs[0].data();
  }

  const list = loadLocalSubmissions();
  return (
    list.find((item) => item.normalizedName === norm && item.editCode === code) ||
    null
  );
}

export async function updateSlamBook(id, editCode, payload, photoFile) {
  let photoUrl = payload.photoDataUrl || null;
  if (photoFile) {
    photoUrl = await fileToCompressedDataUrl(photoFile, 600);
  }

  const updates = {
    updatedAt: new Date().toISOString(),
    publicConsent: Boolean(payload.publicConsent),
    signature: payload.signature || payload.friendName.trim(),
    selectedReactions: payload.selectedReactions || {},
    answers: payload.answers || {},
    rapidFire: payload.rapidFire || {},
    photoDataUrl: photoUrl,
  };

  if (isFirebaseConfigured && db) {
    const docRef = doc(db, 'slam_submissions', id);
    const existing = await getDoc(docRef);
    if (!existing.exists() || existing.data().editCode !== editCode) {
      throw new Error('Invalid Edit Code or submission not found.');
    }
    await updateDoc(docRef, updates);
    return { ...existing.data(), ...updates };
  }

  const list = loadLocalSubmissions();
  const idx = list.findIndex((item) => item.id === id && item.editCode === editCode);
  if (idx === -1) throw new Error('Invalid Edit Code or submission not found.');
  list[idx] = { ...list[idx], ...updates };
  saveLocalSubmissions(list);
  return list[idx];
}

export async function getPublicWallEntries() {
  if (!isRevealUnlocked()) {
    return [];
  }

  let list = [];
  if (isFirebaseConfigured && db) {
    const q = query(
      collection(db, 'slam_submissions'),
      where('publicConsent', '==', true),
      where('approvedForPublicWall', '==', true),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    list = snap.docs.map((d) => d.data());
  } else {
    list = loadLocalSubmissions().filter(
      (item) => item.publicConsent && item.approvedForPublicWall
    );
  }

  // Strictly expose ONLY non-private, safe fields for the public wall
  return list.map((item) => ({
    id: item.id,
    friendName: item.friendName,
    funnyTitle: item.answers?.p1_funny_title || 'Certified Friend',
    threeWords: item.answers?.p2_three_words || '',
    roast: item.answers?.p6_one_sentence || '',
    movieTitle: item.answers?.p6_movie_title || '',
    oneWord: item.answers?.p8_one_word || '',
    friendshipLine: item.answers?.p10_friendship_one_sentence || '',
    signature: item.signature || item.friendName,
    createdAt: item.createdAt,
  }));
}

export async function getAllSubmissionsForOwner() {
  if (!isRevealUnlocked()) {
    return [];
  }
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'slam_submissions'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data());
  }
  return loadLocalSubmissions();
}

export async function togglePublicApproval(id, approved) {
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'slam_submissions', id), {
      approvedForPublicWall: approved,
    });
    return;
  }
  const list = loadLocalSubmissions();
  const idx = list.findIndex((item) => item.id === id);
  if (idx !== -1) {
    list[idx].approvedForPublicWall = approved;
    saveLocalSubmissions(list);
  }
}

export async function ownerSignIn({ email, password, pin }) {
  if (isFirebaseConfigured && auth) {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return { mode: 'firebase', user: cred.user };
  }
  if ((pin || '').trim() !== OWNER_DEMO_PIN) {
    throw new Error(`Incorrect Owner PIN! (Default demo PIN: ${OWNER_DEMO_PIN})`);
  }
  sessionStorage.setItem('wizzys_owner_authed', 'true');
  return { mode: 'local', user: { email: 'wizzy@owner.local' } };
}

export async function ownerSignOut() {
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
  }
  sessionStorage.removeItem('wizzys_owner_authed');
}

export function subscribeOwnerAuth(callback) {
  if (isFirebaseConfigured && auth) {
    return onAuthStateChanged(auth, (user) => callback(Boolean(user), user));
  }
  const isAuthed = sessionStorage.getItem('wizzys_owner_authed') === 'true';
  callback(isAuthed, isAuthed ? { email: 'wizzy@owner.local' } : null);
  return () => {};
}
