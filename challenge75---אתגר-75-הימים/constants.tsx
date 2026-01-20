
export const QUOTES = [
  "ההצלחה היא סך כל המאמצים הקטנים שחוזרים על עצמם יום אחר יום.",
  "הגוף שלך הוא הבית היחיד שבו אתה חייב לחיות.",
  "משמעת היא הבחירה בין מה שאתה רוצה עכשיו לבין מה שאתה רוצה הכי הרבה.",
  "אל תפסיק עד שתהיה גאה.",
  "היום הוא הזדמנות נוספת להשתפר.",
  "הדרך הטובה ביותר לחזות את העתיד היא ליצור אותו.",
  "הכוח לא מגיע ממה שאתה יכול לעשות. הוא מגיע ממה שחשבת שאינך יכול."
];

export const WORKOUT_TYPES = [
  { name: 'פילאטיס', caloriesPerMin: 4 },
  { name: 'אימון כוח', caloriesPerMin: 8 },
  { name: 'הליכה', caloriesPerMin: 5 },
  { name: 'ריצה', caloriesPerMin: 12 },
  { name: 'מכשירים', caloriesPerMin: 6 },
  { name: 'קיקבוקס', caloriesPerMin: 10 }
];

export const MEAL_TYPES: string[] = ['ארוחת בוקר', 'נשנוש 1', 'ארוחת צהריים', 'נשנוש 2', 'ארוחת ערב', 'נשנושים נוספים'];

export const AVATARS = [
  { id: 'lion', label: 'גור אריה', url: 'https://api.dicebear.com/7.x/adventurer-neutral/svg?seed=Simba&backgroundColor=ffdfbf' },
  { id: 'panda', label: 'פנדה', url: 'https://api.dicebear.com/7.x/adventurer-neutral/svg?seed=Panda&backgroundColor=d1d4f9' },
  { id: 'kitten', label: 'חתלתול ג׳ינג׳י', url: 'https://api.dicebear.com/7.x/adventurer-neutral/svg?seed=Kitty&backgroundColor=ffd5dc' },
  { id: 'fox', label: 'שועל', url: 'https://api.dicebear.com/7.x/adventurer-neutral/svg?seed=Fox&backgroundColor=ffdfbf' },
  { id: 'wolf', label: 'גור זאב', url: 'https://api.dicebear.com/7.x/adventurer-neutral/svg?seed=Wolf&backgroundColor=b6e3f4' },
  { id: 'rabbit', label: 'ארנב לבן', url: 'https://api.dicebear.com/7.x/adventurer-neutral/svg?seed=Bunny&backgroundColor=c0aede' },
  { id: 'bear', label: 'דוב חום', url: 'https://api.dicebear.com/7.x/adventurer-neutral/svg?seed=Bear&backgroundColor=ffdfbf' }
];

export const FOOD_UNITS = [
  { label: "גרם", value: 1, discrete: false },
  { label: "יחידה", value: 100, discrete: true },
  { label: "כפית", value: 5, discrete: true },
  { label: "כף", value: 15, discrete: true },
  { label: "חצי כוס", value: 120, discrete: true },
  { label: "כוס", value: 240, discrete: true }
];

export const ISRAELI_FOOD_DB = [
  { name: "אורז מבושל", calories: 130, protein: 2.7, carbs: 28, fats: 0.3 },
  { name: "פסטה מבושלת", calories: 158, protein: 5.8, carbs: 30, fats: 0.9 },
  { name: "חזה עוף מבושל", calories: 165, protein: 31, carbs: 0, fats: 3.6 },
  { name: "חומוס (צבר/אחלה)", calories: 250, protein: 7, carbs: 12, fats: 18 },
  { name: "טחינה מוכנה", calories: 160, protein: 5, carbs: 4, fats: 14 },
  { name: "ביצה קשה", calories: 155, protein: 13, carbs: 1.1, fats: 11 }
];
