import dailyHabits from '../assets/images/resource-daily-habits.jpg';
import growth from '../assets/images/resource-growth.jpg';
import kindness from '../assets/images/resource-kindness.jpg';
import mentalHealth from '../assets/images/resource-mental-health.jpg';
import wellnessToolkit from '../assets/images/resource_wellness_toolkit_1796218119439.jpg';
import gathering from '../assets/images/hero_tribe_gathering_1796218117938.jpg';
import sessionStudio from '../assets/images/sunday_session_studio_1796218119530.jpg';
import wellbeingEvent from '../assets/images/upcoming-event-wellbeing-hd.jpg';
import missKim from '../assets/images/team_miss_kim_portrait_1796218117166.jpg';
import rastafar from '../assets/images/team_dr_rastafar_portrait_1796218118865.jpg';
import yodit from '../assets/images/team_yodit_portrait_1796218117941.jpg';
import featuredMic from '../assets/images/featured_podcast_mic.jpg';
import guestMic from '../assets/images/guest-microphone-blue-hd.jpg';
import drGladys from '../assets/images/Dr. Gladys.jpg';
import drRastafaSupport from '../assets/images/Dr. RAStafa.jpg';
import msKim from '../assets/images/Ms Kim.jpg';
import msYodit from '../assets/images/Ms Yodit.jpg';

const LOCAL_IMAGES: Array<[string, string]> = [
  ['resource-daily-habits.jpg', dailyHabits],
  ['resource-growth.jpg', growth],
  ['resource-kindness.jpg', kindness],
  ['resource-mental-health.jpg', mentalHealth],
  ['resource_wellness_toolkit_1796218119439.jpg', wellnessToolkit],
  ['hero_tribe_gathering_1796218117938.jpg', gathering],
  ['sunday_session_studio_1796218119530.jpg', sessionStudio],
  ['upcoming-event-wellbeing', wellbeingEvent],
  ['team_miss_kim_portrait_1796218117166.jpg', missKim],
  ['team_dr_rastafar_portrait_1796218118865.jpg', rastafar],
  ['team_yodit_portrait_1796218117941.jpg', yodit],
  ['featured_podcast_mic.jpg', featuredMic],
  ['guest-microphone-blue', guestMic],
  ['dr. gladys.jpg', drGladys],
  ['dr. rastafa.jpg', drRastafaSupport],
  ['ms kim.jpg', msKim],
  ['ms yodit.jpg', msYodit],
];

const DEFAULT_TRIBE_IMAGE = gathering;

export function tribeImage(source?: string | null): string {
  if (!source) return DEFAULT_TRIBE_IMAGE;
  let normalized = source.toLowerCase();
  try {
    normalized = decodeURIComponent(source).toLowerCase();
  } catch {
    // Keep the original URL if it contains an invalid percent escape.
  }
  const local = LOCAL_IMAGES.find(([filename]) => normalized.includes(filename.toLowerCase()));
  if (local) return local[1];
  if (/^https?:\/\//i.test(source)) return source;
  return DEFAULT_TRIBE_IMAGE;
}
