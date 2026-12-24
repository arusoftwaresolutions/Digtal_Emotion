"use client";
import ExperienceDesignStyles from "./ExperienceDesignStyles";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useParams } from "next/navigation";
import type { ExperienceContent } from "@/lib/types";
import {
  ArrowDown,
  Award,
  BookOpen,
  Flower2,
  GraduationCap,
  Heart,
  Mail,
  Music2,
  PartyPopper,
  Sparkles,
  Stars,
  Trophy,
} from "lucide-react";

type Props = {
  title: string;
  occasion: string;
  content: ExperienceContent;
  branded?: boolean;
};

type ExperienceProps = {
  content: ExperienceContent;
  branded: boolean;
  opened: boolean;
  setOpened: (value: boolean) => void;
  revealed: boolean;
  setRevealed: (value: boolean) => void;
  personalPhotos: ExperienceContent["photos"];
  occasion?: string;
};

const decorations = [
  { symbol: "✦", left: "8%", delay: "-2s", size: "18px" },
  { symbol: "♡", left: "19%", delay: "-8s", size: "24px" },
  { symbol: "✿", left: "34%", delay: "-5s", size: "20px" },
  { symbol: "✧", left: "51%", delay: "-11s", size: "17px" },
  { symbol: "♥", left: "68%", delay: "-4s", size: "20px" },
  { symbol: "✦", left: "83%", delay: "-9s", size: "22px" },
  { symbol: "❀", left: "94%", delay: "-6s", size: "19px" },
];

const themeContent = {
  rose: {
    eyebrow: "A MESSAGE FROM THE HEART",
    birthdayEyebrow: "A BEAUTIFUL DAY, JUST FOR YOU",
    letterTitle: "Words I wanted you to know.",
    galleryTitle: "Our little collection of memories.",
    galleryLabel: "MEMORIES MADE WITH LOVE",
    surpriseTitle: "A little secret for you...",
    coverButton: "OPEN YOUR LOVE LETTER",
    storyLabel: "A NOTE WRITTEN JUST FOR YOU",
    accent: "#ed9dbb",
  },
  sunshine: {
    eyebrow: "TODAY IS YOUR MOMENT",
    birthdayEyebrow: "LET THE CELEBRATION BEGIN",
    letterTitle: "A reason to celebrate you!",
    galleryTitle: "The moments that make us smile.",
    galleryLabel: "GOOD TIMES, GREAT MEMORIES",
    surpriseTitle: "One last reason to smile...",
    coverButton: "LET'S CELEBRATE",
    storyLabel: "A SPECIAL MESSAGE FOR YOU",
    accent: "#f7c66d",
  },
  forest: {
    eyebrow: "A MOMENT TO REMEMBER",
    birthdayEyebrow: "ANOTHER CHAPTER BEGINS",
    letterTitle: "A memory worth keeping.",
    galleryTitle: "Pages from our story.",
    galleryLabel: "PAGES OF OUR STORY",
    surpriseTitle: "A memory tucked away for you...",
    coverButton: "OPEN YOUR KEEPSAKE",
    storyLabel: "A NOTE FOR THE MEMORY BOOK",
    accent: "#b6d19d",
  },
  midnight: {
    eyebrow: "A MOMENT BEYOND WORDS",
    birthdayEyebrow: "TONIGHT, THE STORY IS YOURS",
    letterTitle: "Something beneath the stars.",
    galleryTitle: "Moments written in time.",
    galleryLabel: "FRAGMENTS OF FOREVER",
    surpriseTitle: "A final little revelation...",
    coverButton: "ENTER YOUR STORY",
    storyLabel: "A MESSAGE FROM THE HEART",
    accent: "#b4c0ff",
  },
} as const;

type RecipientLanguage = "en" | "am" | "ti";

// Static recipient-facing copy is translated at the presentation layer. Creator
// supplied fields (to/from/opening/message/reveal/closing/photo captions) are
// deliberately left untouched so a recipient sees the sender's own words.
const RECIPIENT_COPY: Record<string, { am: string; ti: string }> = {
  "MAKE EVERY MOMENT MEAN MORE": {
    am: "እያንዳንዱን አፍታ የበለጠ ትርጉም ያለው ያድርጉ",
    ti: "ንነፍሲ ወከፍ ቅጽበት ዝያዳ ትርጉም ዘለዎ ግበሮ",
  },
  "Report received": { am: "ሪፖርቱ ደርሶናል", ti: "ጸብጻብኩም ተቐቢልናዮ" },
  "Report this experience": {
    am: "ይህን ተሞክሮ ሪፖርት አድርግ",
    ti: "ነዚ ተመኩሮ ሪፖርት ግበር",
  },
  "FOR ALL THE LITTLE THINGS": {
    am: "ለእነዚያ ሁሉ ትንንሽ ነገሮች",
    ti: "ንኹሎም እቶም ንኣሽቱ ነገራት",
  },
  "A LITTLE SOMETHING I OWE YOU": {
    am: "ልሰጥህ የሚገባኝ ትንሽ ነገር",
    ti: "ክህበካ ዝግበኣኒ ንእሽቶ ነገር",
  },
  "This is for": { am: "ይህ ለ", ti: "እዚ ን" },
  "REVEAL MY THANKS": { am: "ምስጋናዬን ክፈት", ti: "ምስጋናይ ግለጽ" },
  "THERE IS SOMETHING I WANT YOU TO KNOW": {
    am: "እንድታውቀው የምፈልገው ነገር አለ",
    ti: "ክትፈልጦ ዝደሊ ነገር ኣሎ",
  },
  "A NOTE FROM THE HEART": { am: "ከልብ የተጻፈ መልእክት", ti: "ካብ ልቢ ዝተጻሕፈ መልእኽቲ" },
  "Thank you,": { am: "አመሰግናለሁ፣", ti: "የቐንየለይ፣" },
  "WHAT I WANT YOU TO REMEMBER": { am: "እንድታስታውሰው የምፈልገው", ti: "ክትዝክሮ ዝደሊ" },
  "Some things should never go unsaid.": {
    am: "አንዳንድ ነገሮች ሳይነገሩ መቅረት የለባቸውም።",
    ti: "ገለ ነገራት ከይተነግሩ ክተርፉ የብሎምን።",
  },
  "Your kindness": { am: "ደግነትህ", ti: "ሕያውነትካ" },
  "Your presence": { am: "መኖርህ", ti: "ምህላውካ" },
  "The little things": { am: "ትንንሽ ነገሮች", ti: "እቶም ንኣሽቱ ነገራት" },
  "More than a simple thank you.": {
    am: "ከቀላል ምስጋና በላይ።",
    ti: "ካብ ቀሊል ምስጋና ንላዕሊ።",
  },
  "With a grateful heart,": { am: "በምስጋና የተሞላ ልብ፣", ti: "ብምስጋና ዝመልአ ልቢ፣" },
  "MOMENTS I TREASURE": { am: "የማከብራቸው አፍታዎች", ti: "ዘኽብሮም ቅጽበታት" },
  "Little memories. A lot of meaning.": {
    am: "ትንንሽ ትዝታዎች። ብዙ ትርጉም።",
    ti: "ንኣሽቱ ዝክርታት። ብዙሕ ትርጉም።",
  },
  "Some moments deserve to stay close.": {
    am: "አንዳንድ አፍታዎች ሁልጊዜ በቅርብ ሊቆዩ ይገባል።",
    ti: "ገለ ቅጽበታት ኩሉ ግዜ ቀረባ ክጸንሑ ይግባእ።",
  },
  "Make every moment mean more.": {
    am: "እያንዳንዱ አፍታ የበለጠ ትርጉም ይኑረው።",
    ti: "ንነፍሲ ወከፍ ቅጽበት ዝያዳ ትርጉም ይሃሉዎ።",
  },
  "WITH GRATITUDE": { am: "በምስጋና", ti: "ብምስጋና" },
  "Some memories are felt more than seen.": {
    am: "አንዳንድ ትዝታዎች ከሚታዩት ይልቅ ይሰማሉ።",
    ti: "ገለ ዝክርታት ካብ ዝረኣዩ ንላዕሊ ይስምዑ።",
  },
  "A REMINDER FOR ANOTHER DAY": { am: "ለሌላ ቀን ማስታወሻ", ti: "ንካልእ መዓልቲ መዘኻኸሪ" },
  "Never doubt the good you bring into the world.": {
    am: "ወደ ዓለም የምታመጣውን መልካምነት ፈጽሞ አትጠራጠር።",
    ti: "ናብ ዓለም እተምጽኦ ሰናይ ፈጺምካ ኣይትጠራጠር።",
  },
  "ONE MORE THING": { am: "አንድ ተጨማሪ ነገር", ti: "ሓደ ተወሳኺ ነገር" },
  "There is something else I want to tell you.": {
    am: "ሌላ ልነግርህ የምፈልገው ነገር አለ።",
    ti: "ካልእ ክነግረካ ዝደሊ ነገር ኣሎ።",
  },
  "Open your little surprise": {
    am: "ትንሹን አስገራሚ ስጦታ ክፈት",
    ti: "ነቲ ንእሽቶ ዘገርም ህያብ ክፈት",
  },
  "Your browser does not support audio playback.": {
    am: "አሳሽህ የድምፅ ማጫወትን አይደግፍም።",
    ti: "መርበብ ሓበሬታኻ ድምጺ ምጽዋት ኣይድግፍን።",
  },
  "AND I MEAN EVERY WORD": {
    am: "እያንዳንዱን ቃል ከልቤ ነው የምለው",
    ti: "ነፍሲ ወከፍ ቃል ብልበይ እየ ዝብሎ",
  },
  "YOUR JOURNEY. YOUR ACHIEVEMENT.": { am: "ጉዞህ። ስኬትህ።", ti: "ጉዕዞኻ። ዓወትካ።" },
  "TODAY, WE CELEBRATE YOUR JOURNEY": {
    am: "ዛሬ ጉዞህን እናከብራለን",
    ti: "ሎሚ ጉዕዞኻ ነብዕል",
  },
  "You made it,": { am: "ተሳክቶልሃል፣", ti: "በጺሕካዮ፣" },
  "CELEBRATE YOUR GRADUATION": { am: "የምረቃህን በዓል አክብር", ti: "ምረቓኻ ኣብዕል" },
  "YOUR NEXT CHAPTER STARTS HERE": {
    am: "ቀጣዩ ምዕራፍህ እዚህ ይጀምራል",
    ti: "ዝቕጽል ምዕራፍካ ኣብዚ ይጅምር",
  },
  "THE DAY YOU WORKED SO HARD FOR": {
    am: "በጣም የደከምክበት ቀን",
    ti: "ኣዝዩ ዝጸዓርካሉ መዓልቲ",
  },
  "Congratulations,": { am: "እንኳን ደስ አለህ፣", ti: "እንቋዕ ሓጎሰካ፣" },
  "THE ACHIEVEMENT": { am: "ስኬቱ", ti: "እቲ ዓወት" },
  "A DREAM TURNED INTO REALITY": { am: "ህልም እውን እውን ሆነ", ti: "ሕልሚ ናብ ሓቂ ተቐይሩ" },
  "This is what perseverance looks like.": {
    am: "ጽናት ማለት ይህ ነው።",
    ti: "ጽንዓት እዚ እዩ ዝመስል።",
  },
  "You should be proud of yourself.": {
    am: "በራስህ መኩራት አለብህ።",
    ti: "ብርእስኻ ክትሕበን ይግባእ።",
  },
  "With pride and happiness,": { am: "በኩራትና በደስታ፣", ti: "ብኩርዓትን ሓጎስን፣" },
  "LOOK HOW FAR YOU HAVE COME": {
    am: "ምን ያህል እንደተጓዝክ ተመልከት",
    ti: "ክንደይ ከም ዝተጓዝካ ርአ",
  },
  "One journey. Countless lessons. A beautiful achievement.": {
    am: "አንድ ጉዞ። ብዙ ትምህርቶች። ውብ ስኬት።",
    ti: "ሓደ ጉዕዞ። ብዙሓት ትምህርትታት። ጽቡቕ ዓወት።",
  },
  "The beginning": { am: "መጀመሪያው", ti: "መጀመርታ" },
  "The journey": { am: "ጉዞው", ti: "እቲ ጉዕዞ" },
  "The achievement": { am: "ስኬቱ", ti: "እቲ ዓወት" },
  "MOMENTS ALONG THE WAY": {
    am: "በጉዞው ላይ የነበሩ አፍታዎች",
    ti: "ኣብ ጉዕዞ ዝነበሩ ቅጽበታት",
  },
  "A journey worth remembering.": {
    am: "ሊታሰብ የሚገባው ጉዞ።",
    ti: "ክዝከር ዝግብኦ ጉዕዞ።",
  },
  "THE NEXT CHAPTER IS YOURS": {
    am: "ቀጣዩ ምዕራፍ ያንተ ነው",
    ti: "ዝቕጽል ምዕራፍ ናትካ እዩ",
  },
  "May the world open beautiful doors for you.": {
    am: "ዓለም ውብ በሮችን ትክፈትልህ።",
    ti: "ዓለም ጽቡቓት ማዕጾታት ትኽፈተልካ።",
  },
  "May you find opportunities that inspire you.": {
    am: "የሚያነሳሱህን እድሎች ታግኝ።",
    ti: "ዘተበራትዑኻ ዕድላት ትረክብ።",
  },
  "May your courage take you places you once only dreamed of.": {
    am: "ድፍረትህ በህልም ብቻ ወደነበሩ ቦታዎች ይውሰድህ።",
    ti: "ትብዓትካ ቀደም ኢልካ ብሕልሚ ጥራይ እትርእዮም ዝነበርካ ቦታታት ይውሰደካ።",
  },
  "May you never stop learning, growing, and believing.": {
    am: "መማርን፣ ማደግን እና ማመንን ፈጽሞ አታቋርጥ።",
    ti: "ምምሃርን፣ ምዕባይን ምእማንን ፈጺምካ ኣይተቋርጽ።",
  },
  "ONE MORE THING FOR THE GRADUATE": {
    am: "ለተመራቂው አንድ ተጨማሪ ነገር",
    ti: "ንተመራቒ ሓደ ተወሳኺ ነገር",
  },
  "There is one more message waiting for you.": {
    am: "አንድ ተጨማሪ መልእክት ይጠብቅሃል።",
    ti: "ሓደ ተወሳኺ መልእኽቲ ይጽበየካ ኣሎ።",
  },
  "Reveal your special message": { am: "ልዩ መልእክትህን ግለጽ", ti: "ፍሉይ መልእኽትኻ ግለጽ" },
  "YOUR MOMENT. YOUR ACHIEVEMENT.": {
    am: "የአንተ አፍታ። የአንተ ስኬት።",
    ti: "ቅጽበትካ። ዓወትካ።",
  },
  "THIS MOMENT DESERVES TO BE CELEBRATED": {
    am: "ይህ አፍታ መከበር ይገባዋል",
    ti: "እዚ ቅጽበት ክብሪ ይግብኦ",
  },
  "YOUR CELEBRATION STARTS HERE": { am: "የአከባበርህ ይጀምራል", ti: "በዓልካ ኣብዚ ይጅምር" },
  "THERE'S SOMETHING WAITING FOR YOU": {
    am: "አንድ ነገር ይጠብቅሃል",
    ti: "ሓደ ነገር ይጽበየካ ኣሎ",
  },
  "A MOMENT WORTH CELEBRATING": { am: "መከበር የሚገባው አፍታ", ti: "ክብሪ ዝግብኦ ቅጽበት" },
  "THE SPOTLIGHT IS YOURS": { am: "ትኩረቱ ያንተ ነው", ti: "ትኹረት ናትካ እዩ" },
  "YOU MADE IT HAPPEN": { am: "አንተ አሳካኸው", ti: "ንስኻ ኣሳኺትካዮ" },
  "I'm so happy for you.": {
    am: "ለአንተ በጣም ደስ ብሎኛል።",
    ti: "ብዛዕባኻ ኣዝየ ተሓጒሰ ኣለኹ።",
  },
  "Celebrating you,": { am: "አንተን እያከበርኩ፣", ti: "እናብዕለካ፣" },
  "AND THIS IS JUST THE BEGINNING": {
    am: "ይህ ገና መጀመሪያ ብቻ ነው",
    ti: "እዚ ገና መጀመርታ ጥራይ እዩ",
  },
  "May this be one of many reasons to celebrate.": {
    am: "ይህ ከብዙ የደስታ ምክንያቶች አንዱ ይሁን።",
    ti: "እዚ ካብ ብዙሓት ምኽንያታት በዓል ሓደ ይኹን።",
  },
  "More opportunities to shine.": {
    am: "የበለጠ የመብራት እድሎች።",
    ti: "ዝያዳ ናይ ምብራህ ዕድላት።",
  },
  "More dreams turning into reality.": {
    am: "ተጨማሪ ህልሞች ወደ እውነት ሲቀየሩ።",
    ti: "ተወሳኺ ሕልምታት ናብ ሓቂ ክቕየሩ።",
  },
  "More moments that make you proud.": {
    am: "የሚያኮሩህ ተጨማሪ አፍታዎች።",
    ti: "ዘሕብኑኻ ተወሳኺ ቅጽበታት።",
  },
  "YOUR CELEBRATION ISN'T OVER": {
    am: "አከባበሩ ገና አላበቃም",
    ti: "በዓልካ ገና ኣይተወድአን",
  },
  "WORDS THAT MATTER": { am: "ትርጉም ያላቸው ቃላት", ti: "ትርጉም ዘለዎም ቃላት" },
  "A LETTER I SHOULD HAVE WRITTEN": {
    am: "መጻፍ የነበረብኝ ደብዳቤ",
    ti: "ክጽሕፎ ዝነበረኒ ደብዳቤ",
  },
  "I owe you some words.": {
    am: "ልነግርህ የሚገባኝ ቃል አለ።",
    ti: "ክነግረካ ዝግበኣኒ ቃል ኣሎ።",
  },
  "READ MY LETTER": { am: "ደብዳቤዬን አንብብ", ti: "ደብዳቤይ ኣንብብ" },
  "A MOMENT OF HONESTY": { am: "የእውነት አፍታ", ti: "ናይ ሓቂ ቅጽበት" },
  "Some words": { am: "አንዳንድ ቃላት", ti: "ገለ ቃላት" },
  "deserve to be said.": { am: "መነገር ይገባቸዋል።", ti: "ክንገሩ ይግባእ።" },
  "With sincerity,": { am: "ከቅንነት ጋር፣", ti: "ብቅንዕና፣" },
  "WHAT I WANT YOU TO KNOW": { am: "እንድታውቀው የምፈልገው", ti: "ክትፈልጦ ዝደሊ" },
  "I'm not here to make excuses.": {
    am: "ሰበብ ለማቅረብ አልመጣሁም።",
    ti: "ምኽንያታት ከቕርብ ኣይመጻእኩን።",
  },
  "Take responsibility for my actions.": {
    am: "ለድርጊቴ ሃላፊነት መውሰድ።",
    ti: "ንተግባረይ ሓላፍነት ምውሳድ።",
  },
  "Listen and understand instead of defending myself.": {
    am: "ራሴን ከመከላከል ይልቅ መስማትና መረዳት።",
    ti: "ካብ ምክልኻል ርእሰይ ምስማዕን ምርዳእን።",
  },
  "Show through my actions that I mean these words.": {
    am: "እነዚህን ቃላት እንደምማንበት በድርጊቴ ማሳየት።",
    ti: "ነዞም ቃላት ብሓቂ ከም ዝብሎም ብተግባረይ ምርኣይ።",
  },
  "THE MOMENTS I TREASURE": { am: "የማከብራቸው አፍታዎች", ti: "ዘኽብሮም ቅጽበታት" },
  "There is still so much worth remembering.": {
    am: "አሁንም ሊታሰቡ የሚገቡ ብዙ ነገሮች አሉ።",
    ti: "ገና ክዝከሩ ዝግብኦም ብዙሓት ነገራት ኣለዉ።",
  },
  "A PLACE FOR MEMORIES": { am: "ለትዝታዎች የተዘጋጀ ቦታ", ti: "ንዝክርታት ዝተዳለወ ቦታ" },
  "Some moments will always matter.": {
    am: "አንዳንድ አፍታዎች ሁልጊዜ ትርጉም ይኖራቸዋል።",
    ti: "ገለ ቅጽበታት ኩሉ ግዜ ትርጉም ክህልዎም እዩ።",
  },
  "There is something else I want you to know.": {
    am: "ሌላ እንድታውቀው የምፈልገው ነገር አለ።",
    ti: "ካልእ ክትፈልጦ ዝደሊ ነገር ኣሎ።",
  },
  "Read my final words": { am: "የመጨረሻ ቃሎቼን አንብብ", ti: "ናይ መወዳእታ ቃላተይ ኣንብብ" },
  "A LITTLE WORLD MADE FOR YOU": {
    am: "ለአንተ ብቻ የተፈጠረ ትንሽ ዓለም",
    ti: "ንኣኻ ጥራይ ዝተሰርሐ ንእሽቶ ዓለም",
  },
  "Happy Birthday,": { am: "መልካም ልደት፣", ti: "ርሑስ ልደት፣" },
  "Every special moment deserves a place in our hearts.": {
    am: "እያንዳንዱ ልዩ አፍታ በልባችን ውስጥ ቦታ ይገባዋል።",
    ti: "ነፍሲ ወከፍ ፍሉይ ቅጽበት ኣብ ልብና ቦታ ይግብኦ።",
  },
  MEMORIES: { am: "ትዝታዎች", ti: "ዝክርታት" },
  "A special place for beautiful moments.": {
    am: "ለውብ አፍታዎች ልዩ ቦታ።",
    ti: "ንጽቡቓት ቅጽበታት ፍሉይ ቦታ።",
  },
  "ONE MORE LITTLE SURPRISE": {
    am: "አንድ ተጨማሪ ትንሽ አስገራሚ ነገር",
    ti: "ሓደ ተወሳኺ ንእሽቶ ዘገርም ነገር",
  },
  "Reveal your surprise": { am: "አስገራሚ ስጦታህን ግለጽ", ti: "ዘገርም ህያብካ ግለጽ" },
  "In a world full of people,": {
    am: "በሰዎች በተሞላ ዓለም ውስጥ፣",
    ti: "ኣብ ብሰባት ዝመልአ ዓለም፣",
  },
  "there is you.": { am: "አንተ አለህ።", ti: "ንስኻ ኣለኻ።" },
  "Open this little world": { am: "ይህን ትንሽ ዓለም ክፈት", ti: "ነዛ ንእሽቶ ዓለም ክፈት" },
  "A FEELING, GIVEN ITS OWN PLACE": {
    am: "የራሱ ቦታ የተሰጠው ስሜት",
    ti: "ናቱ ቦታ ዝተዋህቦ ስምዒት",
  },
  "this is for you.": { am: "ይህ ለአንተ ነው።", ti: "እዚ ንኣኻ እዩ።" },
  "WORDS I KEEP IN MY HEART": { am: "በልቤ የምይዛቸው ቃላት", ti: "ኣብ ልበይ ዝሕዞም ቃላት" },
  "OUR LITTLE UNIVERSE": { am: "የእኛ ትንሽ ዓለም", ti: "ናትና ንእሽቶ ዓለም" },
  "Every memory has a place here.": {
    am: "እያንዳንዱ ትዝታ እዚህ ቦታ አለው።",
    ti: "ነፍሲ ወከፍ ዝክሪ ኣብዚ ቦታ ኣለዎ።",
  },
  "There is a little more in my heart.": {
    am: "በልቤ ውስጥ ትንሽ ተጨማሪ ነገር አለ።",
    ti: "ኣብ ልበይ ቁሩብ ተወሳኺ ነገር ኣሎ።",
  },
  "Open the hidden note": { am: "የተደበቀውን መልእክት ክፈት", ti: "ነቲ ዝተሓብአ መልእኽቲ ክፈት" },
  "MADE WITH LOVE ON YELEBE": { am: "በፍቅር በየልቤ የተሰራ", ti: "ብፍቕሪ ኣብ የልቤ ዝተሰርሐ" },
  "A MOMENT TO REMEMBER": { am: "የማይረሳ አፍታ", ti: "ዘይርሳዕ ቅጽበት" },
  "I HAVE BEEN WAITING TO ASK YOU SOMETHING": {
    am: "አንድ ነገር ልጠይቅህ ስጠብቅ ቆይቻለሁ",
    ti: "ሓደ ነገር ክሓተካ ክጽበ ጸኒሐ",
  },
  "this moment is ours.": { am: "ይህ አፍታ የእኛ ነው።", ti: "እዚ ቅጽበት ናትና እዩ።" },
  "There is something for you": {
    am: "ለአንተ የተዘጋጀ ነገር አለ",
    ti: "ንኣኻ ዝተዳለወ ነገር ኣሎ",
  },
  "BEFORE I ASK": { am: "ከመጠየቄ በፊት", ti: "ቅድሚ ምሕታተይ" },
  "Every great story": { am: "እያንዳንዱ ታላቅ ታሪክ", ti: "ነፍሲ ወከፍ ዓቢ ታሪኽ" },
  "begins with": { am: "ይጀምራል በ", ti: "ይጅምር ብ" },
  "a moment.": { am: "አንድ አፍታ።", ti: "ሓደ ቅጽበት።" },
  "A FEW WORDS FIRST": { am: "መጀመሪያ ጥቂት ቃላት", ti: "መጀመርታ ሒደት ቃላት" },
  "THE MOMENTS THAT BROUGHT US HERE": {
    am: "እዚህ ያደረሱን አፍታዎች",
    ti: "ናብዚ ዘብጽሑና ቅጽበታት",
  },
  "THE MOMENT I HAVE BEEN SAVING": {
    am: "ስጠብቀው የቆየሁት አፍታ",
    ti: "እናጽንሖ ዝጸናሕኩ ቅጽበት",
  },
  "There is one question left.": {
    am: "አንድ ጥያቄ ብቻ ቀርቷል።",
    ti: "ሓደ ሕቶ ጥራይ ተሪፉ ኣሎ።",
  },
  "Reveal the question": { am: "ጥያቄውን ግለጽ", ti: "ነቲ ሕቶ ግለጽ" },
  "A MOMENT MADE FOR YOU": { am: "ለአንተ የተዘጋጀ አፍታ", ti: "ንኣኻ ዝተዳለወ ቅጽበት" },
  "Every beautiful moment deserves to be remembered.": {
    am: "እያንዳንዱ ውብ አፍታ መታሰብ ይገባዋል።",
    ti: "ነፍሲ ወከፍ ጽቡቕ ቅጽበት ክዝከር ይግብኦ።",
  },
  "Tap to reveal your surprise": {
    am: "አስገራሚውን ለመግለጥ ንካ",
    ti: "ነቲ ዘገርም ንምግላጽ ጠውቕ",
  },

  "The care you show, even in the smallest moments, leaves a mark that words cannot fully describe.":
    {
      am: "በትንንሽ አፍታዎች እንኳን የምታሳየው እንክብካቤ በቃላት ሊገለጽ የማይችል አሻራ ይተዋል።",
      ti: "ኣብ ንኣሽቱ ቅጽበታት እኳ እተርእዮ ክንክን ብቃላት ክግለጽ ዘይክእል ምልክት ይገድፍ።",
    },
  "You make ordinary days feel a little lighter just by being yourself.": {
    am: "ራስህ በመሆንህ ብቻ ተራ ቀኖችን ቀለል እንዲሉ ታደርጋለህ።",
    ti: "ብምዃንካ ጥራይ ንልሙዳት መዓልታት ቁሩብ ቀለልቲ ትገብሮም።",
  },
  "The thoughtful gestures, the time, and the effort never go unnoticed.": {
    am: "አሳቢ ድርጊቶችህ፣ የምትሰጠው ጊዜና ጥረት ፈጽሞ አይታለፉም።",
    ti: "እቶም ብሓልዮት እትገብሮም ተግባራት፣ ግዜኻን ጻዕርኻን ፈጺሞም ኣይርስዑን።",
  },
  "You matter. Your kindness matters. And the way you make people feel matters more than you may ever know.":
    {
      am: "አንተ ዋጋ አለህ። ደግነትህም ዋጋ አለው። ሰዎችን እንዲሰማቸው የምታደርገውም ከምታውቀው በላይ ትርጉም አለው።",
      ti: "ንስኻ ኣገዳሲ ኢኻ። ሕያውነትካ ኣገዳሲ እዩ። ንሰባት ከመይ ከም ዝስምዖም እትገብሮ ካብ እትፈልጦ ንላዕሊ ትርጉም ኣለዎ።",
    },
  "The journey was not always easy. There were lessons, difficult days, sacrifices, and moments when giving up might have seemed easier. But you kept going. Today, that determination has brought you to this beautiful milestone.":
    {
      am: "ጉዞው ሁልጊዜ ቀላል አልነበረም። ትምህርቶች፣ አስቸጋሪ ቀኖች፣ መስዋዕቶችና መተው ቀላል የሚመስልባቸው ጊዜያት ነበሩ። ግን ቀጠልክ። ዛሬ ያ ቁርጠኝነት ወደዚህ ውብ ምዕራፍ አድርሶሃል።",
      ti: "እቲ ጉዕዞ ኩሉ ግዜ ቀሊል ኣይነበረን። ትምህርትታት፣ ኣጸገምቲ መዓልታት፣ መስዋእትታትን ምቁራጽ ዝቐለለ ዝመስለሉ ግዜታትን ነይሮም። ግና ቀጺልካ። ሎሚ እቲ ቆራጽነት ናብዚ ጽቡቕ ደረጃ ኣብጺሑካ።",
    },
  "Every great achievement starts with a decision to begin.": {
    am: "እያንዳንዱ ታላቅ ስኬት ለመጀመር በሚደረግ ውሳኔ ይጀምራል።",
    ti: "ነፍሲ ወከፍ ዓቢ ዓወት ክትጅምር ብዝወሰንካዮ ውሳነ ይጅምር።",
  },
  "Every challenge helped shape the person you are today.": {
    am: "እያንዳንዱ ፈተና ዛሬ ያለህን ሰው ለመቅረጽ ረድቷል።",
    ti: "ነፍሲ ወከፍ ብድሆ ነቲ ሎሚ ዘለኻዮ ሰብ ንምቕራጽ ሓጊዙ።",
  },
  "You kept going, and today you have every reason to celebrate.": {
    am: "ቀጠልክ፤ ዛሬም ለማክበር ሁሉም ምክንያቶች አሉህ።",
    ti: "ቀጺልካ፤ ሎሚ ንምብዓል ኩሉ ምኽንያት ኣለካ።",
  },
  "Every photograph holds a piece of the story that brought you here.": {
    am: "እያንዳንዱ ፎቶግራፍ እዚህ ያደረሰህን ታሪክ አንድ ክፍል ይይዛል።",
    ti: "ነፍሲ ወከፍ ስእሊ ናብዚ ዘብጽሓካ ታሪኽ ክፋል ሒዙ ኣሎ።",
  },
  "YOUR JOURNEY": { am: "ጉዞህ", ti: "ጉዕዞኻ" },
  "Every step has a story worth remembering.": {
    am: "እያንዳንዱ እርምጃ ሊታሰብ የሚገባ ታሪክ አለው።",
    ti: "ነፍሲ ወከፍ ስጉምቲ ክዝከር ዝግብኦ ታሪኽ ኣለዎ።",
  },
  "Look at": { am: "ተመልከት", ti: "ርአ" },
  "This is what dedication looks like.": {
    am: "ቁርጠኝነት የሚባለው ይህ ነው።",
    ti: "ተወፋይነት እዚ እዩ ዝመስል።",
  },
  "Every step, every challenge, every moment you chose not to give up has brought you to this beautiful milestone.":
    {
      am: "እያንዳንዱ እርምጃ፣ እያንዳንዱ ፈተና፣ እና ተስፋ ላለመቁረጥ የመረጥክበት እያንዳንዱ አፍታ ወደዚህ ውብ ስኬት አድርሶሃል።",
      ti: "ነፍሲ ወከፍ ስጉምቲ፣ ነፍሲ ወከፍ ብድሆ፣ ተስፋ ከይቆረጽካ ዝመረጽካሉ ነፍሲ ወከፍ ቅጽበት ናብዚ ጽቡቕ ዓወት ኣብጺሑካ።",
    },
  "The journey deserves a place in the spotlight.": {
    am: "ይህ ጉዞ በትኩረት መሃል ቦታ ይገባዋል።",
    ti: "እቲ ጉዕዞ ኣብ ትኹረት ቦታ ይግብኦ።",
  },
  "Every memory is part of the story that brought you here.": {
    am: "እያንዳንዱ ትዝታ እዚህ ያደረሰህ የታሪኩ ክፍል ነው።",
    ti: "ነፍሲ ወከፍ ዝክሪ ናብዚ ዘብጽሓካ ታሪኽ ክፋል እዩ።",
  },
  "There's one more thing waiting for you.": {
    am: "አንድ ተጨማሪ ነገር ይጠብቅሃል።",
    ti: "ሓደ ተወሳኺ ነገር ይጽበየካ ኣሎ።",
  },
  "This isn't about finding excuses. It's about being honest, recognizing what happened, and saying what I should have said.":
    {
      am: "ይህ ሰበብ ስለመፈለግ አይደለም። እውነተኛ መሆን፣ የተፈጠረውን መቀበልና ማለት የነበረብኝን መናገር ነው።",
      ti: "እዚ ምኽንያት ምድላይ ኣይኮነን። ሓቀኛ ምዃን፣ ዝተፈጸመ ምእማንን ክብሎ ዝነበረኒ ምዝራብን እዩ።",
    },
  "I understand that my actions may have hurt you. Your feelings matter, and I don't expect everything to become okay just because I said I'm sorry.":
    {
      am: "ድርጊቴ ሊጎዳህ እንደቻለ እገነዘባለሁ። ስሜትህ ዋጋ አለው፤ ይቅርታ በማለቴ ብቻ ሁሉም ነገር ወዲያውኑ ይስተካከላል ብዬ አልጠብቅም።",
      ti: "ተግባረይ ከም ዝጎድኣካ እርዳእ እየ። ስምዒትካ ኣገዳሲ እዩ፤ ይቕረታ ብምባለይ ጥራይ ኩሉ ብቕጽበት ክሰርሕ ኣይጽበን።",
    },
  "Whatever this moment means to you, I hope you feel how much care went into it.":
    {
      am: "ይህ አፍታ ለአንተ ምንም ትርጉም ቢኖረው፣ በዚህ ውስጥ ምን ያህል እንክብካቤ እንዳለ እንዲሰማህ እመኛለሁ።",
      ti: "እዚ ቅጽበት ንዓኻ ዝኾነ ትርጉም ይሃልዎ፣ ክንደይ ክንክን ከም ዝተገብረሉ ክትስምዖ ተስፋ እገብር።",
    },
  "Take a breath, then open the moment I made for you.": {
    am: "ትንፋሽ ውሰድ፣ ከዚያም ለአንተ ያዘጋጀሁትን አፍታ ክፈት።",
    ti: "ትንፋሽ ውሰድ፣ ድሕሪኡ ነቲ ንኣኻ ዘዳለኽዎ ቅጽበት ክፈት።",
  },
  "A MESSAGE FROM THE HEART": { am: "ከልብ የመጣ መልእክት", ti: "ካብ ልቢ ዝመጸ መልእኽቲ" },
  "A BEAUTIFUL DAY, JUST FOR YOU": {
    am: "ለአንተ ብቻ የተዘጋጀ ውብ ቀን",
    ti: "ንኣኻ ጥራይ ዝተዳለወ ጽቡቕ መዓልቲ",
  },
  "Words I wanted you to know.": {
    am: "እንድታውቃቸው የፈለግኳቸው ቃላት።",
    ti: "ክትፈልጦም ዝደለኹ ቃላት።",
  },
  "Our little collection of memories.": {
    am: "የእኛ ትንሽ የትዝታ ስብስብ።",
    ti: "ናትና ንእሽቶ ስብስብ ዝክርታት።",
  },
  "MEMORIES MADE WITH LOVE": { am: "በፍቅር የተፈጠሩ ትዝታዎች", ti: "ብፍቕሪ ዝተፈጥሩ ዝክርታት" },
  "A little secret for you...": {
    am: "ለአንተ ትንሽ ሚስጥር...",
    ti: "ንኣኻ ንእሽቶ ምስጢር...",
  },
  "OPEN YOUR LOVE LETTER": { am: "የፍቅር ደብዳቤህን ክፈት", ti: "ናይ ፍቕሪ ደብዳቤኻ ክፈት" },
  "A NOTE WRITTEN JUST FOR YOU": {
    am: "ለአንተ ብቻ የተጻፈ መልእክት",
    ti: "ንኣኻ ጥራይ ዝተጻሕፈ መልእኽቲ",
  },
  "A reason to celebrate you!": {
    am: "አንተን ለማክበር ምክንያት!",
    ti: "ንኣኻ ንምብዓል ምኽንያት!",
  },
  "The moments that make us smile.": {
    am: "ፈገግ የሚያሰኙን አፍታዎች።",
    ti: "ፍሽኽታ ዘምጽኡልና ቅጽበታት።",
  },
  "GOOD TIMES, GREAT MEMORIES": {
    am: "ውብ ጊዜያት፣ ታላቅ ትዝታዎች",
    ti: "ጽቡቕ ግዜ፣ ዓበይቲ ዝክርታት",
  },
  "One last reason to smile...": {
    am: "ለመጨረሻ ጊዜ ፈገግ ለማለት ምክንያት...",
    ti: "ንመወዳእታ ግዜ ንምፍሽካር ምኽንያት...",
  },
  "LET'S CELEBRATE": { am: "እናክብር", ti: "ነብዕል" },
  "A SPECIAL MESSAGE FOR YOU": {
    am: "ለአንተ የተዘጋጀ ልዩ መልእክት",
    ti: "ንኣኻ ዝተዳለወ ፍሉይ መልእኽቲ",
  },
  "A MOMENT BEYOND WORDS": {
    am: "ከቃላት በላይ የሆነ አፍታ",
    ti: "ካብ ቃላት ንላዕሊ ዝኾነ ቅጽበት",
  },
  "TONIGHT, THE STORY IS YOURS": {
    am: "ዛሬ ምሽት ታሪኩ ያንተ ነው",
    ti: "ሎሚ ምሸት እቲ ታሪኽ ናትካ እዩ",
  },
  "Something beneath the stars.": {
    am: "ከከዋክብት በታች ያለ ነገር።",
    ti: "ኣብ ትሕቲ ከዋኽብቲ ዘሎ ነገር።",
  },
  "Moments written in time.": {
    am: "በጊዜ የተጻፉ አፍታዎች።",
    ti: "ኣብ ግዜ ዝተጻሕፉ ቅጽበታት።",
  },
  "FRAGMENTS OF FOREVER": { am: "የዘላለም ቁርጥራጮች", ti: "ክፋላት ዘለኣለም" },
  "A final little revelation...": {
    am: "የመጨረሻ ትንሽ ግልጽ ማድረግ...",
    ti: "ናይ መወዳእታ ንእሽቶ ምግላጽ...",
  },
  "ENTER YOUR STORY": { am: "ወደ ታሪክህ ግባ", ti: "ናብ ታሪኽካ እቶ" },
  "A MEMORY WORTH KEEPING": { am: "ሊጠበቅ የሚገባ ትዝታ", ti: "ክዕቀብ ዝግብኦ ዝክሪ" },
  "Pages from our story.": { am: "ከታሪካችን ገጾች።", ti: "ካብ ታሪኽና ገጻት።" },
  "PAGES OF OUR STORY": { am: "የታሪካችን ገጾች", ti: "ገጻት ታሪኽና" },
  "A memory tucked away for you...": {
    am: "ለአንተ የተቀመጠ ትዝታ...",
    ti: "ንኣኻ ዝተቐመጠ ዝክሪ...",
  },
  "OPEN YOUR KEEPSAKE": { am: "የተቀመጠውን ትዝታ ክፈት", ti: "ነቲ ዝተዓቀበ ዝክሪ ክፈት" },
  "A NOTE FOR THE MEMORY BOOK": {
    am: "ለትዝታ መዝገብ የተጻፈ ማስታወሻ",
    ti: "ንመዝገብ ዝክርታት ዝተጻሕፈ ማስታወሻ",
  },
  "ANOTHER CHAPTER BEGINS": { am: "ሌላ ምዕራፍ ይጀምራል", ti: "ካልእ ምዕራፍ ይጅምር" },
  "A memory worth keeping.": { am: "ሊጠበቅ የሚገባ ትዝታ።", ti: "ክዕቀብ ዝግብኦ ዝክሪ።" },
  "TODAY IS YOUR MOMENT": { am: "ዛሬ የአንተ አፍታ ነው", ti: "ሎሚ ቅጽበትካ እዩ" },
  "LET THE CELEBRATION BEGIN": { am: "በዓሉ ይጀምር", ti: "በዓሉ ይጀምር" },
};

function normalizeRecipientText(value: string) {
  return value.replace(/\\s+/g, " ").trim();
}

function useRecipientLanguage(language: RecipientLanguage) {
  const originals = useRef(new WeakMap<Text, string>());
  const attributeOriginals = useRef(
    new WeakMap<Element, Map<string, string>>(),
  );

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".recipient");
    if (!root) return;
    if (language === "en") {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const text = node as Text;
        const original = originals.current.get(text);
        if (original !== undefined && text.textContent !== original)
          text.textContent = original;
      }
      root.querySelectorAll("*").forEach((element) => {
        const saved = attributeOriginals.current.get(element);
        saved?.forEach((value, name) => element.setAttribute(name, value));
      });
      return;
    }

    const translate = () => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const text = node as Text;
        const current = text.textContent ?? "";
        if (!originals.current.has(text)) originals.current.set(text, current);
        const original = originals.current.get(text) ?? current;
        const translated =
          RECIPIENT_COPY[normalizeRecipientText(original)]?.[language];
        if (translated && current !== translated) text.textContent = translated;
      }
      root
        .querySelectorAll<HTMLElement>(
          "[aria-label], [title], [placeholder], img[alt]",
        )
        .forEach((element) => {
          for (const name of ["aria-label", "title", "placeholder", "alt"]) {
            const value = element.getAttribute(name);
            if (value === null) continue;
            let saved = attributeOriginals.current.get(element);
            if (!saved) {
              saved = new Map();
              attributeOriginals.current.set(element, saved);
            }
            if (!saved.has(name)) saved.set(name, value);
            const original = saved.get(name) ?? value;
            const translated =
              RECIPIENT_COPY[normalizeRecipientText(original)]?.[language];
            if (translated && value !== translated)
              element.setAttribute(name, translated);
          }
        });
    };

    translate();
    const observer = new MutationObserver(() => {
      observer.disconnect();
      translate();
      observer.observe(root, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
      });
    });
    observer.observe(root, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
    });
    return () => observer.disconnect();
  }, [language]);
}

export default function RecipientExperience({
  title,
  occasion,
  content,
  branded = true,
}: Props) {
  useRecipientLanguage((content.language as RecipientLanguage) ?? "en");

  const [opened, setOpened] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [reported, setReported] = useState(false);

  const params = useParams<{ slug: string }>();
  const isPremium = !branded;

  const personalPhotos = isPremium
    ? content.photos.filter((photo) => Boolean(photo.url))
    : [];

  const normalizedOccasion = occasion.toLowerCase().trim();

  const isGraduation =
    normalizedOccasion.includes("graduat") ||
    normalizedOccasion.includes("commencement") ||
    normalizedOccasion.includes("degree");

  const isCongratulations =
    normalizedOccasion.includes("congrat") ||
    normalizedOccasion.includes("achievement") ||
    normalizedOccasion.includes("promotion") ||
    normalizedOccasion.includes("success") ||
    normalizedOccasion.includes("well done");

  const isApology =
    normalizedOccasion.includes("apology") ||
    normalizedOccasion.includes("sorry") ||
    normalizedOccasion.includes("forgive");

  const isBirthday = normalizedOccasion.includes("birthday");

  const isProposal =
    normalizedOccasion.includes("proposal") ||
    normalizedOccasion.includes("engagement") ||
    normalizedOccasion.includes("marry me") ||
    normalizedOccasion.includes("marriage question");

  const isLove =
    normalizedOccasion.includes("love") ||
    normalizedOccasion.includes("romance") ||
    normalizedOccasion.includes("valentine");

  const isAppreciation =
    normalizedOccasion.includes("appreciat") ||
    normalizedOccasion.includes("gratitude") ||
    normalizedOccasion.includes("thank you") ||
    normalizedOccasion.includes("thank-you") ||
    normalizedOccasion === "thanks" ||
    normalizedOccasion.includes("thanksgiving");
  const isFriendship = normalizedOccasion.includes("friend");

  const isMemory =
    normalizedOccasion.includes("memory") ||
    normalizedOccasion.includes("memories") ||
    normalizedOccasion.includes("remember");

  const occasionClass = isGraduation
    ? "graduation"
    : isAppreciation
      ? "appreciation"
      : isCongratulations
        ? "congratulations"
        : isApology
          ? "apology"
          : isBirthday
            ? "birthday"
            : isProposal
              ? "proposal"
              : isLove
                ? "love"
                : isFriendship
                  ? "friendship"
                  : isMemory
                    ? "memory"
                    : "other";

  const validDesign =
    content.designId === "design-2" ||
    content.designId === "design-3" ||
    content.designId === "design-4" ||
    content.designId === "design-5" ||
    content.designId === "design-6"
      ? content.designId
      : "design-1";

  const designClass = `design-${validDesign}`;
  async function report() {
    const reason = window.prompt(
      "Why are you reporting this experience? (spam, abuse, privacy, copyright, other)",
    );

    if (!reason) return;

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: params.slug, reason }),
      });

      if (response.ok) {
        setReported(true);
      } else {
        window.alert(
          "We could not submit your report. Please try again later.",
        );
      }
    } catch {
      window.alert("We could not submit your report. Please try again later.");
    }
  }

  const experienceProps: ExperienceProps = {
    content,
    branded,
    opened,
    setOpened,
    revealed,
    setRevealed,
    personalPhotos,
    occasion: occasionClass,
  };

  return (
    <main
      lang={content.language}
      aria-label={title}
      className={`recipient theme-${content.theme} ${designClass} occasion-${occasionClass}`}
    >
      {validDesign === "design-5" ? (
        <LivingMemoriesExperience {...experienceProps} />
      ) : validDesign === "design-6" ? (
        <FeelingsUniverseExperience {...experienceProps} />
      ) : isGraduation ? (
        <GraduationExperience {...experienceProps} />
      ) : isAppreciation ? (
        <AppreciationExperience {...experienceProps} />
      ) : isCongratulations ? (
        <CongratulationsExperience {...experienceProps} />
      ) : isApology ? (
        <ApologyExperience {...experienceProps} />
      ) : isBirthday ? (
        <BirthdayExperience {...experienceProps} />
      ) : isProposal ? (
        <ProposalExperience {...experienceProps} />
      ) : isLove ? (
        <LoveExperience {...experienceProps} />
      ) : (
        <ClassicExperience {...experienceProps} />
      )}
      <ExperienceDesignStyles />
      <footer className="recipient-footer">
        {branded && (
          <>
            <span>
              YELEBE <i>♥</i>
            </span>
            <span>MAKE EVERY MOMENT MEAN MORE</span>
          </>
        )}

        <button
          className="report-link"
          onClick={report}
          disabled={reported}
          type="button"
        >
          {reported ? "Report received" : "Report this experience"}
        </button>
      </footer>

      <style jsx>{`
        .recipient-footer {
          position: relative;
          z-index: 3;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 12px 25px;
          padding: 25px 15px;
          color: #ffffff9c;
          background: #17151d;
          font-size: 9px;
          letter-spacing: 2px;
          text-align: center;
        }

        .recipient-footer > span:first-child {
          color: white;
          font-weight: 800;
          letter-spacing: 3px;
        }

        .recipient-footer i {
          color: #ed9dbb;
          font-style: normal;
        }

        .report-link {
          padding: 7px 12px;
          border: 1px solid #ffffff35;
          border-radius: 30px;
          background: transparent;
          color: #ffffffa0;
          font: inherit;
          letter-spacing: 1px;
          cursor: pointer;
        }

        .report-link:disabled {
          cursor: default;
          opacity: 0.6;
        }
      `}</style>
    </main>
  );
}

/* -------------------------------------------------------------------------- */
/* DESIGN 5 — THE LIVING MEMORIES                                             */
/* -------------------------------------------------------------------------- */

function LivingMemoriesExperience({
  content,
  personalPhotos,
  occasion = "other",
}: ExperienceProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const photos = personalPhotos.filter((photo) => Boolean(photo.url));
  const occasionLabels: Record<
    string,
    { kicker: string; stage: string; action: string; hint: string }
  > = {
    birthday: {
      kicker: "THE BIRTHDAY HIGHLIGHT REEL",
      stage: "A YEAR OF REASONS TO CELEBRATE",
      action: "OPEN YOUR SURPRISE",
      hint: "Every snapshot holds a birthday wish.",
    },
    love: {
      kicker: "A PRIVATE STORY OF US",
      stage: "THE MOMENTS I KEEP CLOSE",
      action: "OPEN THIS MOMENT",
      hint: "A little piece of my heart is in every frame.",
    },
    friendship: {
      kicker: "THE FRIENDSHIP SCRAPBOOK",
      stage: "OUR GREATEST RANDOM ADVENTURES",
      action: "REVISIT THIS MEMORY",
      hint: "Tap a snapshot and remember the chaos.",
    },
    apology: {
      kicker: "A MOMENT FOR REFLECTION",
      stage: "WHAT I VALUE AND WANT TO PROTECT",
      action: "READ THIS MEMORY",
      hint: "A quiet reminder of what matters.",
    },
    congratulations: {
      kicker: "YOUR VICTORY HIGHLIGHTS",
      stage: "MILESTONES WORTH CELEBRATING",
      action: "VIEW THIS MILESTONE",
      hint: "Every frame marks how far you have come.",
    },
    graduation: {
      kicker: "THE CHAPTERS THAT BUILT YOU",
      stage: "THE JOURNEY BEHIND THE ACHIEVEMENT",
      action: "OPEN THIS CHAPTER",
      hint: "Every photograph marks a step forward.",
    },
    appreciation: {
      kicker: "A GALLERY OF GRATITUDE",
      stage: "THE LITTLE THINGS I NOTICE",
      action: "OPEN A THANK-YOU",
      hint: "Every frame holds one reason I appreciate you.",
    },
    proposal: {
      kicker: "THE ROAD THAT LED ME HERE",
      stage: "EVERY MOMENT BROUGHT ME CLOSER",
      action: "REVISIT OUR STORY",
      hint: "One final question waits at the end.",
    },
    memory: {
      kicker: "A TIME CAPSULE",
      stage: "MOMENTS TIME COULD NOT TAKE",
      action: "UNSEAL THIS MEMORY",
      hint: "Some moments deserve to be visited again.",
    },
    other: {
      kicker: "A PERSONAL COLLECTION",
      stage: "A STORY MADE FROM YOUR MOMENTS",
      action: "OPEN THIS MOMENT",
      hint: "Each image has a story to tell.",
    },
  };
  const occasionHeadlines: Record<string, string> = {
    birthday: "A year of moments worth celebrating.",
    love: "Every frame is another reason I choose you.",
    friendship: "A thousand memories, one irreplaceable friend.",
    apology: "Remembering the good, and making room to heal.",
    congratulations: "The moments that brought you here.",
    graduation: "The chapters that made this milestone.",
    appreciation: "The little moments I am grateful for.",
    proposal: "Every memory led me to this question.",
    memory: "A time capsule of us.",
    other: "A collection made just for you.",
  };

  useEffect(() => {
    if (activeIndex === null || photos.length < 2) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowRight")
        setActiveIndex((current) =>
          current === null ? null : (current + 1) % photos.length,
        );
      if (event.key === "ArrowLeft")
        setActiveIndex((current) =>
          current === null
            ? null
            : (current - 1 + photos.length) % photos.length,
        );
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, photos.length]);

  return (
    <section
      className={`living-memories living-${content.theme} living-occasion-${occasion}`}
    >
      <div className="living-noise" aria-hidden="true" />
      <header className="living-header">
        <span>YELEBE · A PERSONAL COLLECTION</span>
        <span>FOR {content.to.toUpperCase()}</span>
      </header>
      <div className="living-intro">
        <span className="living-kicker">
          {occasionLabels[occasion]?.kicker || "A COLLECTION OF MOMENTS"}
        </span>
        <h1>{occasionHeadlines[occasion] || occasionHeadlines.other}</h1>
        <p>
          {content.opening ||
            "Every picture holds a little piece of a story. Come closer and revisit the moments."}
        </p>
      </div>
      <div className="living-stage">
        {photos.length ? (
          photos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              className={`living-photo-card living-photo-card-${index % 6}`}
              style={{ "--photo-index": index } as CSSProperties}
              onClick={() => setActiveIndex(index)}
              aria-label={`Open memory: ${photo.caption || photo.alt || `Photo ${index + 1}`}`}
            >
              <img
                src={photo.url}
                alt={photo.alt || photo.caption || `Memory ${index + 1}`}
              />
              <span className="living-photo-hint">
                {occasionLabels[occasion]?.action || "OPEN MEMORY"} ↗
              </span>
            </button>
          ))
        ) : (
          <div className="living-empty">
            <span>✧</span>
            <h2>Your moments belong here.</h2>
            <p>
              The creator can add personal photos to bring this moving gallery
              to life.
            </p>
          </div>
        )}
        <div className="living-stage-caption">
          <span>
            {occasionLabels[occasion]?.stage || "THE LITTLE THINGS WE KEEP"}
          </span>
          <b>
            {occasion === "proposal"
              ? "Follow the story"
              : occasion === "apology"
                ? "Take a quiet moment"
                : "Tap any photograph"}
          </b>
          <small>
            {occasionLabels[occasion]?.hint ||
              "Each image has a story to tell."}
          </small>
        </div>
      </div>
      <div className="living-footer-note">
        <span>MADE WITH CARE BY {content.from}</span>
        <p>{content.closing}</p>
      </div>

      {activeIndex !== null && photos[activeIndex] && (
        <div
          className="living-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Photo memory"
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            className="living-close"
            onClick={() => setActiveIndex(null)}
            aria-label="Close photo"
          >
            ×
          </button>
          <button
            type="button"
            className="living-nav living-prev"
            aria-label="Previous photo"
            onClick={(event) => {
              event.stopPropagation();
              setActiveIndex((activeIndex - 1 + photos.length) % photos.length);
            }}
          >
            ‹
          </button>
          <figure onClick={(event) => event.stopPropagation()}>
            <img
              src={photos[activeIndex].url}
              alt={photos[activeIndex].alt || "A shared memory"}
            />
            <figcaption>
              <span>
                MEMORY {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(photos.length).padStart(2, "0")}
              </span>
              <p>
                {photos[activeIndex].caption || "A moment worth keeping close."}
              </p>
            </figcaption>
          </figure>
          <button
            type="button"
            className="living-nav living-next"
            aria-label="Next photo"
            onClick={(event) => {
              event.stopPropagation();
              setActiveIndex((activeIndex + 1) % photos.length);
            }}
          >
            ›
          </button>
        </div>
      )}

      <style jsx>{`
        .living-memories {
          position: relative;
          isolation: isolate;
          min-height: 100vh;
          overflow: hidden;
          padding: 25px clamp(18px, 6vw, 90px) 55px;
          color: #f8f1e9;
          background: radial-gradient(
            ellipse at 50% 35%,
            #66505b,
            #28232e 65%,
            #171820
          );
          font-family: Arial, sans-serif;
        }
        .living-noise {
          position: absolute;
          inset: 0;
          z-index: -1;
          opacity: 0.12;
          background-image: radial-gradient(#fff 0.55px, transparent 0.7px);
          background-size: 5px 5px;
          pointer-events: none;
        }
        .living-header {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          border-bottom: 1px solid #ffffff30;
          padding: 12px 0;
          font-size: 9px;
          letter-spacing: 2px;
          color: #e7d5d4;
        }
        .living-intro {
          max-width: 760px;
          margin: clamp(65px, 10vh, 125px) auto 45px;
          text-align: center;
        }
        .living-kicker {
          font-size: 10px;
          letter-spacing: 3px;
          color: #e9b9c3;
        }
        .living-intro h1 {
          margin: 18px 0;
          font:
            500 clamp(42px, 7vw, 86px)/0.98 Georgia,
            serif;
          letter-spacing: -3px;
        }
        .living-intro h1 em {
          color: #edb8c2;
          font-weight: 400;
        }
        .living-intro p {
          max-width: 540px;
          margin: 0 auto;
          color: #e1d5d5;
          font-size: 15px;
          line-height: 1.8;
        }
        .living-stage {
          position: relative;
          display: flex;
          min-height: 440px;
          max-width: 1050px;
          margin: auto;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 18px;
          padding: 35px 20px 95px;
        }
        .living-photo-card {
          position: relative;
          width: clamp(125px, 17vw, 205px);
          height: clamp(170px, 23vw, 260px);
          padding: 8px;
          border: 0;
          background: #fff;
          box-shadow: 0 18px 55px #0006;
          cursor: pointer;
          animation: living-float 6s ease-in-out infinite;
          transition:
            transform 0.25s,
            box-shadow 0.25s;
        }
        .living-photo-card:nth-child(2n) {
          animation-delay: -2s;
        }
        .living-photo-card:nth-child(3n) {
          animation-delay: -4s;
        }
        .living-photo-card:hover {
          z-index: 4;
          transform: translateY(-14px) rotate(0deg) scale(1.06);
          box-shadow: 0 25px 70px #0009;
        }
        .living-photo-card-0 {
          transform: rotate(-8deg);
        }
        .living-photo-card-1 {
          transform: rotate(5deg);
        }
        .living-photo-card-2 {
          transform: rotate(-3deg);
        }
        .living-photo-card-3 {
          transform: rotate(8deg);
        }
        .living-photo-card-4 {
          transform: rotate(-6deg);
        }
        .living-photo-card-5 {
          transform: rotate(4deg);
        }
        .living-photo-card img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .living-photo-hint {
          position: absolute;
          left: 8px;
          right: 8px;
          bottom: 8px;
          padding: 9px 4px;
          background: #211c25c9;
          color: #fff;
          font-size: 8px;
          letter-spacing: 1.5px;
          opacity: 0;
          transition: opacity 0.2s;
        }
        .living-photo-card:hover .living-photo-hint,
        .living-photo-card:focus-visible .living-photo-hint {
          opacity: 1;
        }
        .living-stage-caption {
          position: absolute;
          bottom: 12px;
          left: 0;
          right: 0;
          display: flex;
          align-items: center;
          flex-direction: column;
          gap: 6px;
          text-align: center;
        }
        .living-stage-caption span,
        .living-lightbox figcaption span {
          font-size: 8px;
          letter-spacing: 2px;
          color: #e8b9c2;
        }
        .living-stage-caption b {
          font:
            500 21px Georgia,
            serif;
        }
        .living-stage-caption small {
          color: #c9bdc2;
        }
        .living-empty {
          max-width: 420px;
          text-align: center;
          padding: 35px;
          border: 1px dashed #ffffff55;
          border-radius: 22px;
        }
        .living-empty > span {
          font-size: 42px;
          color: #edb8c2;
        }
        .living-empty h2 {
          font:
            500 27px Georgia,
            serif;
        }
        .living-empty p {
          color: #d9cbd0;
          line-height: 1.6;
        }
        .living-footer-note {
          margin: 55px auto 0;
          text-align: center;
          color: #d4c4ca;
        }
        .living-footer-note span {
          font-size: 8px;
          letter-spacing: 2px;
        }
        .living-footer-note p {
          font:
            italic 18px Georgia,
            serif;
        }
        .living-lightbox {
          position: fixed;
          z-index: 1000;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: clamp(8px, 3vw, 40px);
          padding: 55px 15px 25px;
          background: #09080def;
          backdrop-filter: blur(14px);
        }
        .living-lightbox figure {
          max-width: min(72vw, 650px);
          max-height: 85vh;
          margin: 0;
          text-align: center;
        }
        .living-lightbox figure img {
          display: block;
          max-width: 100%;
          max-height: 68vh;
          object-fit: contain;
          margin: auto;
          box-shadow: 0 25px 90px #0009;
        }
        .living-lightbox figcaption {
          padding: 18px;
          color: #fff;
        }
        .living-lightbox figcaption p {
          font:
            500 clamp(18px, 3vw, 26px) Georgia,
            serif;
          line-height: 1.4;
          margin: 10px 0;
        }
        .living-close {
          position: absolute;
          right: 22px;
          top: 12px;
          border: 0;
          background: none;
          color: #fff;
          font-size: 38px;
          cursor: pointer;
        }
        .living-nav {
          border: 1px solid #ffffff60;
          border-radius: 50%;
          width: 42px;
          height: 42px;
          background: #ffffff12;
          color: #fff;
          font-size: 32px;
          cursor: pointer;
        }
        @keyframes living-float {
          0%,
          100% {
            translate: 0 0;
          }
          50% {
            translate: 0 -13px;
          }
        }
        /* Each occasion gets its own art direction, not just a changed heading. */
        .living-occasion-birthday {
          background: radial-gradient(
            ellipse at 50% 25%,
            #79502e,
            #38251f 60%,
            #17131a
          );
        }
        .living-occasion-birthday .living-kicker,
        .living-occasion-birthday .living-stage-caption span {
          color: #ffd17a;
        }
        .living-occasion-birthday .living-photo-card {
          border: 5px solid #f8d98e;
          border-radius: 18px;
          box-shadow:
            0 18px 55px #0008,
            0 0 0 2px #fff3;
        }
        .living-occasion-love {
          background: radial-gradient(
            ellipse at 50% 35%,
            #66394e,
            #291d2c 65%,
            #130f19
          );
          font-family: Georgia, serif;
        }
        .living-occasion-love .living-photo-card {
          border-radius: 48% 48% 8px 8px;
          padding: 6px;
          background: #f1dce4;
          box-shadow: 0 18px 60px #e9a6c233;
        }
        .living-occasion-love .living-kicker,
        .living-occasion-love .living-stage-caption span {
          color: #f0b7cf;
        }
        .living-occasion-friendship {
          background: linear-gradient(135deg, #294d48, #1b3437 55%, #28304a);
        }
        .living-occasion-friendship .living-photo-card {
          border-radius: 5px;
          padding: 10px 10px 27px;
          transform: rotate(calc((var(--photo-index) - 2) * 2deg));
          box-shadow:
            5px 8px 0 #e4c98c,
            0 18px 40px #0007;
        }
        .living-occasion-friendship .living-kicker {
          color: #d6d99b;
        }
        .living-occasion-apology {
          background: linear-gradient(145deg, #354448, #252f33 58%, #1d252a);
          font-family: Georgia, serif;
        }
        .living-occasion-apology .living-intro {
          max-width: 620px;
          text-align: left;
        }
        .living-occasion-apology .living-photo-card {
          border-radius: 3px;
          padding: 5px;
          background: #e8e4d9;
          filter: saturate(0.72);
          box-shadow: 0 14px 38px #0005;
        }
        .living-occasion-apology .living-kicker,
        .living-occasion-apology .living-stage-caption span {
          color: #c5d2cb;
        }
        .living-occasion-congratulations {
          background: radial-gradient(
            ellipse at 50% 20%,
            #70502a,
            #2d2520 64%,
            #171619
          );
        }
        .living-occasion-congratulations .living-photo-card {
          border: 2px solid #e8c77e;
          border-radius: 12px;
          box-shadow:
            0 0 0 5px #e8c77e22,
            0 22px 55px #0008;
        }
        .living-occasion-congratulations .living-kicker {
          color: #f5d98e;
        }
        .living-occasion-graduation {
          background: linear-gradient(180deg, #263d50, #1d2c3a 65%, #171f2b);
        }
        .living-occasion-graduation .living-stage {
          max-width: 900px;
          gap: 28px;
        }
        .living-occasion-graduation .living-photo-card {
          border-radius: 2px;
          padding: 7px;
          background: #e8e0ce;
        }
        .living-occasion-graduation .living-photo-card:nth-child(even) {
          translate: 0 16px;
        }
        .living-occasion-graduation .living-kicker {
          color: #a9d3e5;
        }
        .living-occasion-appreciation {
          background: radial-gradient(
            ellipse at 50% 30%,
            #4b5840,
            #28352c 65%,
            #19221e
          );
        }
        .living-occasion-appreciation .living-photo-card {
          border-radius: 50% 50% 8px 8px;
          padding: 7px;
          background: #e8dfc7;
          box-shadow: 0 18px 50px #0006;
        }
        .living-occasion-appreciation .living-kicker {
          color: #d6dca7;
        }
        .living-occasion-proposal {
          background: radial-gradient(
            ellipse at 50% 40%,
            #59334a,
            #241a2d 65%,
            #100f1b
          );
        }
        .living-occasion-proposal .living-intro {
          margin-top: clamp(85px, 14vh, 160px);
        }
        .living-occasion-proposal .living-photo-card {
          border: 1px solid #f1d6b8;
          border-radius: 10px;
          padding: 5px;
          background: #f1d6b8;
          box-shadow:
            0 0 35px #e8b5d333,
            0 20px 55px #0008;
        }
        .living-occasion-proposal .living-stage-caption {
          letter-spacing: 1px;
        }
        .living-occasion-memory {
          background: linear-gradient(135deg, #514333, #302b29 55%, #1d2024);
        }
        .living-occasion-memory .living-photo-card {
          border: 7px solid #c9b99b;
          border-radius: 2px;
          padding: 0;
          filter: sepia(0.14);
          box-shadow: 0 15px 45px #0008;
        }
        .living-occasion-memory .living-kicker {
          color: #d8c7a3;
        }
        .living-occasion-other {
          background: radial-gradient(
            ellipse at 50% 35%,
            #45415f,
            #242436 65%,
            #151522
          );
        }
        @media (max-width: 600px) {
          .living-header {
            font-size: 7px;
            letter-spacing: 1px;
          }
          .living-intro {
            margin-top: 65px;
          }
          .living-intro h1 {
            letter-spacing: -1.5px;
          }
          .living-stage {
            gap: 10px;
            padding-inline: 0;
          }
          .living-photo-card {
            width: clamp(105px, 27vw, 150px);
            height: clamp(145px, 38vw, 195px);
          }
          .living-stage-caption {
            bottom: 0;
          }
          .living-lightbox {
            gap: 7px;
          }
          .living-nav {
            width: 32px;
            height: 32px;
            font-size: 24px;
          }
          .living-lightbox figure {
            max-width: calc(100vw - 90px);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .living-photo-card {
            animation: none;
            transition: none;
          }
        }
      `}</style>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* DESIGN 6 — A UNIVERSE OF FEELINGS                                          */
/* -------------------------------------------------------------------------- */

function FeelingsUniverseExperience({
  content,
  occasion = "other",
}: ExperienceProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const defaults = [
    {
      id: "heart",
      emoji: "💗",
      label: "Love",
      message: "You mean more to me than words can say.",
    },
    {
      id: "smile",
      emoji: "😊",
      label: "Joy",
      message: "You bring happiness into the little moments.",
    },
    {
      id: "star",
      emoji: "✨",
      label: "Admiration",
      message: "I admire the person you are and all that you do.",
    },
    {
      id: "hug",
      emoji: "🫶",
      label: "Gratitude",
      message: "I am grateful to have you in my life.",
    },
    {
      id: "sun",
      emoji: "🌻",
      label: "Hope",
      message: "I hope life gives you many beautiful reasons to smile.",
    },
    {
      id: "spark",
      emoji: "🥹",
      label: "From my heart",
      message: "This comes from a place that words can barely reach.",
    },
  ];
  const occasionFeelings: Record<string, typeof defaults> = {
    birthday: [
      {
        id: "wish",
        emoji: "🎂",
        label: "A wish for you",
        message:
          "May this new year bring you reasons to laugh, grow and feel deeply loved.",
      },
      {
        id: "sparkle",
        emoji: "🎉",
        label: "Your joy",
        message: "Your happiness deserves to be celebrated loudly and often.",
      },
      {
        id: "star",
        emoji: "🌟",
        label: "Your light",
        message: "You make ordinary days brighter just by being yourself.",
      },
      {
        id: "gift",
        emoji: "🎁",
        label: "A surprise",
        message: "I hope life keeps surprising you with beautiful things.",
      },
      {
        id: "cake",
        emoji: "🕯️",
        label: "A new chapter",
        message:
          "May this chapter be kinder, braver and more wonderful than the last.",
      },
      {
        id: "party",
        emoji: "🥳",
        label: "Celebrate",
        message: "Today, the world gets to celebrate the gift of you.",
      },
    ],
    love: [
      {
        id: "look",
        emoji: "💗",
        label: "The way I see you",
        message:
          "There is something beautiful about you that I keep discovering.",
      },
      {
        id: "touch",
        emoji: "🫶",
        label: "Being close",
        message: "Even quiet moments feel special when I share them with you.",
      },
      {
        id: "home",
        emoji: "🏡",
        label: "My safe place",
        message: "With you, even the simplest place can feel like home.",
      },
      {
        id: "forever",
        emoji: "♾️",
        label: "My choice",
        message: "In all the ordinary tomorrows, I still want to choose you.",
      },
      {
        id: "smile",
        emoji: "😊",
        label: "Your smile",
        message: "Your smile has a way of making everything feel lighter.",
      },
      {
        id: "heart",
        emoji: "❤️",
        label: "My heart",
        message: "You matter to me in more ways than I can fit into words.",
      },
    ],
    friendship: [
      {
        id: "laugh",
        emoji: "😂",
        label: "Our laughter",
        message:
          "Thank you for the laughs that turn terrible days into stories.",
      },
      {
        id: "adventure",
        emoji: "🛹",
        label: "Our adventures",
        message:
          "Life is never boring when we find a way to make an adventure.",
      },
      {
        id: "trust",
        emoji: "🤝",
        label: "Having my back",
        message:
          "I know I can count on you, and I hope you know you can count on me.",
      },
      {
        id: "memory",
        emoji: "📸",
        label: "Our memories",
        message:
          "Some of my favourite stories begin with the words remember when.",
      },
      {
        id: "chaos",
        emoji: "🤪",
        label: "Our weirdness",
        message: "Thank you for being wonderfully weird with me.",
      },
      {
        id: "forever",
        emoji: "🌻",
        label: "Always a friend",
        message: "No matter where life takes us, I am cheering for you.",
      },
    ],
    apology: [
      {
        id: "listen",
        emoji: "🕊️",
        label: "I hear you",
        message:
          "I want to understand how my actions affected you, without defending them.",
      },
      {
        id: "account",
        emoji: "🤍",
        label: "I take responsibility",
        message:
          "I am responsible for my choices, and I am sorry for the hurt they caused.",
      },
      {
        id: "regret",
        emoji: "🌧️",
        label: "I regret it",
        message:
          "I wish I had acted differently. I know that saying sorry cannot undo it.",
      },
      {
        id: "respect",
        emoji: "🫂",
        label: "I respect your feelings",
        message:
          "You do not owe me immediate forgiveness. Your feelings deserve space.",
      },
      {
        id: "change",
        emoji: "🌱",
        label: "I will do better",
        message:
          "I want my actions, not just my words, to show that I am learning.",
      },
      {
        id: "hope",
        emoji: "🕯️",
        label: "A hope for peace",
        message:
          "If you are willing, I hope we can take a gentle step forward in time.",
      },
    ],
    congratulations: [
      {
        id: "win",
        emoji: "🏆",
        label: "Your achievement",
        message:
          "You earned this moment through effort, patience and determination.",
      },
      {
        id: "pride",
        emoji: "👏",
        label: "I am proud",
        message: "Seeing you reach this milestone makes me genuinely proud.",
      },
      {
        id: "courage",
        emoji: "🔥",
        label: "Your courage",
        message: "You kept going even when the road was not easy.",
      },
      {
        id: "talent",
        emoji: "🌟",
        label: "Your talent",
        message:
          "Your ability is remarkable, and your dedication makes it shine.",
      },
      {
        id: "future",
        emoji: "🚀",
        label: "What comes next",
        message:
          "This is one great chapter, and I cannot wait to see what follows.",
      },
      {
        id: "cheer",
        emoji: "🥂",
        label: "A celebration",
        message: "Take a moment to enjoy everything you have accomplished.",
      },
    ],
    graduation: [
      {
        id: "journey",
        emoji: "🎓",
        label: "The journey",
        message:
          "Every late night, challenge and lesson helped bring you here.",
      },
      {
        id: "strength",
        emoji: "💪",
        label: "Your persistence",
        message:
          "You kept moving forward, even when the finish line felt far away.",
      },
      {
        id: "knowledge",
        emoji: "📚",
        label: "What you learned",
        message:
          "You leave with more than a qualification—you leave with growth.",
      },
      {
        id: "pride",
        emoji: "🏅",
        label: "A proud moment",
        message: "You deserve to feel proud of the work that brought you here.",
      },
      {
        id: "horizon",
        emoji: "🌅",
        label: "New beginnings",
        message:
          "There are new paths waiting, and I believe in your ability to walk them.",
      },
      {
        id: "future",
        emoji: "🚀",
        label: "Your future",
        message:
          "May your next chapter be full of purpose, discovery and opportunity.",
      },
    ],
    appreciation: [
      {
        id: "kindness",
        emoji: "🌷",
        label: "Your kindness",
        message:
          "The kindness you show people matters more than you may realize.",
      },
      {
        id: "care",
        emoji: "🤲",
        label: "The way you care",
        message: "Thank you for noticing when someone needs support.",
      },
      {
        id: "presence",
        emoji: "☀️",
        label: "Your presence",
        message: "You make spaces feel warmer simply by being there.",
      },
      {
        id: "effort",
        emoji: "💛",
        label: "The little things",
        message:
          "I notice the thoughtful things you do, even when no one says anything.",
      },
      {
        id: "strength",
        emoji: "🌻",
        label: "Who you are",
        message: "I admire your strength and the way you keep showing up.",
      },
      {
        id: "thanks",
        emoji: "🙏",
        label: "Thank you",
        message:
          "I am grateful for you, not just for what you do, but for who you are.",
      },
    ],
    proposal: [
      {
        id: "begin",
        emoji: "✨",
        label: "How it began",
        message:
          "Somehow, meeting you became the beginning of my favourite story.",
      },
      {
        id: "admire",
        emoji: "🌹",
        label: "What I admire",
        message: "I love the person you are and the person I keep discovering.",
      },
      {
        id: "today",
        emoji: "💞",
        label: "This moment",
        message: "I did not want this feeling to remain unspoken.",
      },
      {
        id: "future",
        emoji: "🏡",
        label: "The future",
        message:
          "I dream about the ordinary days and extraordinary moments ahead.",
      },
      {
        id: "promise",
        emoji: "🤝",
        label: "My promise",
        message: "I promise to keep choosing honesty, care and respect.",
      },
      {
        id: "question",
        emoji: "💍",
        label: "One question",
        message: "There is one question I hope you will let me ask…",
      },
    ],
    memory: [
      {
        id: "place",
        emoji: "📍",
        label: "A place",
        message: "Some places keep a little piece of the people we were there.",
      },
      {
        id: "sound",
        emoji: "🎶",
        label: "A sound",
        message: "One familiar song can bring an entire day back.",
      },
      {
        id: "smile",
        emoji: "😊",
        label: "A smile",
        message:
          "I hope this memory brings back the feeling, not only the picture.",
      },
      {
        id: "time",
        emoji: "⌛",
        label: "Time",
        message: "Time moves on, but some moments remain close.",
      },
      {
        id: "heart",
        emoji: "🕯️",
        label: "What remains",
        message: "What mattered then still has a place in my heart.",
      },
      {
        id: "thanks",
        emoji: "🌌",
        label: "Remembering",
        message: "Thank you for being part of a story I will always carry.",
      },
    ],
    other: defaults,
  };
  const savedFeelings = content.feelingMessages?.length
    ? content.feelingMessages
    : defaults;
  const occasionDefaults = occasionFeelings[occasion] || defaults;
  const feelings = occasionDefaults
    .map((occasionDefault, index) => {
      const saved = savedFeelings[index];
      if (!saved) return occasionDefault;
      const isStillGenericDefault =
        saved.id === defaults[index]?.id &&
        saved.emoji === defaults[index]?.emoji &&
        saved.label === defaults[index]?.label &&
        saved.message === defaults[index]?.message;
      return isStillGenericDefault ? occasionDefault : saved;
    })
    .filter((feeling) => feeling.emoji.trim() && feeling.message.trim());
  const occasionHeadlines: Record<string, string> = {
    birthday: "A little universe wishing you the brightest year.",
    love: "A universe full of ways I love you.",
    friendship: "All the feelings behind our friendship.",
    apology: "The feelings I want you to understand.",
    congratulations: "A universe celebrating everything you have achieved.",
    graduation: "Pride, hope and wishes for your next chapter.",
    appreciation: "A universe of reasons I am grateful for you.",
    proposal: "All my feelings lead to one question.",
    memory: "Feelings that time could never take away.",
    other: "A little world of what I feel.",
  };

  return (
    <section
      className={`feelings-universe feelings-${content.theme} feelings-occasion-${occasion}`}
    >
      <div className="feelings-stars" aria-hidden="true" />
      <header className="feelings-header">
        <span>A SMALL UNIVERSE</span>
        <span>CREATED FOR {content.to.toUpperCase()}</span>
      </header>
      <div className="feelings-intro">
        <span>THINGS I FEEL, EVEN WHEN I DON'T SAY THEM</span>
        <h1>{occasionHeadlines[occasion] || occasionHeadlines.other}</h1>
        <p>
          {content.opening ||
            "Every little symbol carries a feeling. Choose one and discover the words behind it."}
        </p>
      </div>
      <div className="feelings-orbit">
        <div className="feelings-orbit-ring ring-one" />
        <div className="feelings-orbit-ring ring-two" />
        <div className="feelings-core">
          <span>
            {occasion === "apology"
              ? "🕊️"
              : occasion === "birthday"
                ? "🎂"
                : occasion === "friendship"
                  ? "🤝"
                  : occasion === "graduation"
                    ? "🎓"
                    : occasion === "congratulations"
                      ? "🏆"
                      : occasion === "appreciation"
                        ? "🌷"
                        : occasion === "memory"
                          ? "⌛"
                          : occasion === "proposal"
                            ? "💍"
                            : "♡"}
          </span>
          <b>{content.to}</b>
          <small>
            {occasion === "apology"
              ? "A MOMENT FOR HONESTY"
              : occasion === "birthday"
                ? "TODAY IS YOUR DAY"
                : occasion === "friendship"
                  ? "MY FAVOURITE HUMAN"
                  : occasion === "graduation"
                    ? "YOUR NEXT CHAPTER"
                    : occasion === "congratulations"
                      ? "YOU EARNED THIS"
                      : occasion === "appreciation"
                        ? "YOU ARE APPRECIATED"
                        : occasion === "memory"
                          ? "KEPT CLOSE"
                          : occasion === "proposal"
                            ? "MY FUTURE"
                            : occasion === "love"
                              ? "MY FAVOURITE PERSON"
                              : "MADE FOR YOU"}
          </small>
        </div>
        {feelings.map((feeling, index) => (
          <button
            key={feeling.id}
            type="button"
            className={`feeling-planet feeling-planet-${index % 6} ${selected === index ? "planet-selected" : ""}`}
            onClick={() => setSelected(index)}
            aria-label={`Reveal ${feeling.label}`}
            aria-pressed={selected === index}
          >
            <span>{feeling.emoji}</span>
            <small>{feeling.label}</small>
          </button>
        ))}
      </div>
      <p className="feelings-instruction">
        TAP A FLOATING FEELING TO DISCOVER ITS MESSAGE
      </p>
      {selected !== null && feelings[selected] && (
        <div className="feeling-reveal" aria-live="polite">
          <button
            type="button"
            className="feeling-reveal-close"
            onClick={() => setSelected(null)}
            aria-label="Close message"
          >
            ×
          </button>
          <span className="feeling-reveal-emoji">
            {feelings[selected].emoji}
          </span>
          <small>A FEELING FROM {content.from.toUpperCase()}</small>
          <h2>{feelings[selected].label}</h2>
          <p>{feelings[selected].message}</p>
        </div>
      )}
      <footer className="feelings-footer">{content.closing}</footer>
      <style jsx>{`
        .feelings-universe {
          position: relative;
          isolation: isolate;
          min-height: 100vh;
          overflow: hidden;
          padding: 24px clamp(18px, 6vw, 85px) 45px;
          color: #f7f1ff;
          background: radial-gradient(
            ellipse at 50% 48%,
            #3c3159,
            #19182d 58%,
            #0d1020
          );
        }
        .feelings-stars {
          position: absolute;
          inset: 0;
          z-index: -1;
          opacity: 0.6;
          background-image:
            radial-gradient(#fff 1px, transparent 1.4px),
            radial-gradient(#c9b8ff 1px, transparent 1.4px);
          background-size:
            83px 83px,
            127px 127px;
          background-position:
            0 0,
            35px 45px;
        }
        .feelings-header {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          padding: 12px 0;
          border-bottom: 1px solid #ffffff25;
          color: #c9c1e5;
          font-size: 8px;
          letter-spacing: 2px;
        }
        .feelings-intro {
          max-width: 700px;
          margin: 65px auto 20px;
          text-align: center;
        }
        .feelings-intro > span {
          font-size: 9px;
          letter-spacing: 2.5px;
          color: #c8b7f7;
        }
        .feelings-intro h1 {
          font:
            500 clamp(38px, 6vw, 68px)/1.02 Georgia,
            serif;
          letter-spacing: -2px;
          margin: 17px 0;
        }
        .feelings-intro h1 em {
          color: #d9b8f2;
          font-weight: 400;
        }
        .feelings-intro p {
          max-width: 520px;
          margin: auto;
          color: #d1cce1;
          line-height: 1.7;
        }
        .feelings-orbit {
          position: relative;
          width: min(88vw, 610px);
          height: min(88vw, 610px);
          min-height: 320px;
          max-height: 610px;
          margin: 0 auto;
        }
        .feelings-orbit-ring {
          position: absolute;
          inset: 13%;
          border: 1px solid #d6c3ff30;
          border-radius: 50%;
          animation: orbit-spin 32s linear infinite;
        }
        .ring-two {
          inset: 25%;
          border-style: dashed;
          animation-direction: reverse;
          animation-duration: 42s;
        }
        .feelings-core {
          position: absolute;
          left: 50%;
          top: 50%;
          translate: -50% -50%;
          display: flex;
          width: 145px;
          height: 145px;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          gap: 6px;
          border: 1px solid #e5d5ff60;
          border-radius: 50%;
          background: radial-gradient(circle, #8b6ab055, #34294e);
          box-shadow: 0 0 65px #b68bff35;
          text-align: center;
        }
        .feelings-core > span {
          font-size: 32px;
          color: #f3b6d1;
        }
        .feelings-core b {
          font:
            500 17px Georgia,
            serif;
        }
        .feelings-core small {
          font-size: 6px;
          letter-spacing: 1px;
          color: #c7b8e0;
        }
        .feeling-planet {
          position: absolute;
          display: flex;
          min-width: 90px;
          align-items: center;
          flex-direction: column;
          gap: 5px;
          border: 1px solid #ffffff35;
          border-radius: 50px;
          padding: 10px 13px;
          background: #ffffff12;
          color: #fff;
          backdrop-filter: blur(9px);
          cursor: pointer;
          animation: planet-float 4s ease-in-out infinite;
          transition:
            background 0.2s,
            scale 0.2s;
        }
        .feeling-planet span {
          font-size: clamp(24px, 4vw, 38px);
        }
        .feeling-planet small {
          font-size: 9px;
          letter-spacing: 0.4px;
          color: #e6dff5;
        }
        .feeling-planet:hover,
        .planet-selected {
          background: #ffffff2b;
          scale: 1.12;
          box-shadow: 0 0 35px #d4b5ff45;
        }
        .feeling-planet-0 {
          left: 43%;
          top: 0;
        }
        .feeling-planet-1 {
          right: 1%;
          top: 28%;
          animation-delay: -1s;
        }
        .feeling-planet-2 {
          right: 10%;
          bottom: 5%;
          animation-delay: -2s;
        }
        .feeling-planet-3 {
          left: 39%;
          bottom: 0;
          animation-delay: -0.5s;
        }
        .feeling-planet-4 {
          left: 0;
          bottom: 20%;
          animation-delay: -2.5s;
        }
        .feeling-planet-5 {
          left: 2%;
          top: 18%;
          animation-delay: -1.5s;
        }
        .feelings-instruction {
          text-align: center;
          color: #c4b8e0;
          font-size: 8px;
          letter-spacing: 2px;
          margin: 0 0 22px;
        }
        .feeling-reveal {
          position: relative;
          max-width: 560px;
          margin: 0 auto 28px;
          padding: 32px 25px;
          border: 1px solid #e2cafa55;
          border-radius: 22px;
          background: linear-gradient(145deg, #ffffff1c, #ffffff08);
          box-shadow: 0 20px 70px #0004;
          text-align: center;
          animation: reveal-in 0.35s ease-out;
        }
        .feeling-reveal-close {
          position: absolute;
          right: 12px;
          top: 8px;
          border: 0;
          background: none;
          color: #fff;
          font-size: 28px;
          cursor: pointer;
        }
        .feeling-reveal-emoji {
          display: block;
          font-size: 42px;
          margin-bottom: 10px;
        }
        .feeling-reveal > small {
          font-size: 8px;
          letter-spacing: 2px;
          color: #cbb8f2;
        }
        .feeling-reveal h2 {
          font:
            500 29px Georgia,
            serif;
          margin: 10px;
        }
        .feeling-reveal p {
          font:
            400 19px/1.65 Georgia,
            serif;
          color: #eee7f8;
          margin: 0;
        }
        .feelings-footer {
          text-align: center;
          color: #d4c5e7;
          font:
            italic 17px Georgia,
            serif;
          margin-top: 35px;
        }
        @keyframes planet-float {
          0%,
          100% {
            translate: 0 0;
          }
          50% {
            translate: 0 -12px;
          }
        }
        @keyframes orbit-spin {
          to {
            rotate: 360deg;
          }
        }
        @keyframes reveal-in {
          from {
            opacity: 0;
            translate: 0 12px;
          }
          to {
            opacity: 1;
            translate: 0 0;
          }
        }
        /* Occasion-specific worlds: the symbols, palette and message tone change with the purpose. */
        .feelings-occasion-birthday {
          background: radial-gradient(
            ellipse at 50% 45%,
            #80512e,
            #35251f 62%,
            #17131a
          );
        }
        .feelings-occasion-birthday .feelings-orbit-ring {
          border-color: #ffd58b66;
        }
        .feelings-occasion-birthday .feelings-core {
          border-radius: 28px;
          background: linear-gradient(145deg, #b77939aa, #4b2c24);
        }
        .feelings-occasion-birthday .feeling-planet {
          border-radius: 18px;
          background: #f5c66c20;
        }
        .feelings-occasion-love {
          background: radial-gradient(
            ellipse at 50% 48%,
            #6e3650,
            #2c1c30 60%,
            #130e19
          );
          font-family: Georgia, serif;
        }
        .feelings-occasion-love .feelings-orbit-ring {
          border-style: solid;
          border-color: #efb5cf55;
        }
        .feelings-occasion-love .feelings-core {
          border-radius: 50%;
          background: radial-gradient(circle, #9c526f99, #3a2037);
        }
        .feelings-occasion-love .feeling-planet {
          border-radius: 50%;
          width: 105px;
          height: 105px;
          justify-content: center;
          background: #f4c1d01c;
        }
        .feelings-occasion-friendship {
          background: linear-gradient(135deg, #31584e, #1d393c 60%, #303b50);
        }
        .feelings-occasion-friendship .feelings-orbit-ring {
          border-style: dashed;
          border-color: #d3d99a66;
        }
        .feelings-occasion-friendship .feelings-core {
          border-radius: 24px;
          rotate: -4deg;
          background: #6c927b66;
        }
        .feelings-occasion-friendship .feeling-planet {
          border-radius: 14px;
          rotate: 3deg;
          background: #e2dba51c;
        }
        .feelings-occasion-apology {
          background: linear-gradient(145deg, #435356, #29363a 60%, #1b2529);
          font-family: Georgia, serif;
        }
        .feelings-occasion-apology .feelings-stars {
          opacity: 0.12;
        }
        .feelings-occasion-apology .feelings-orbit-ring {
          border: 1px solid #d5e0d933;
          animation: none;
        }
        .feelings-occasion-apology .feelings-core {
          border-radius: 12px;
          background: #d5e0d914;
          box-shadow: none;
        }
        .feelings-occasion-apology .feeling-planet {
          border-radius: 10px;
          background: #e0e9e51c;
          animation: none;
        }
        .feelings-occasion-congratulations {
          background: radial-gradient(
            ellipse at 50% 40%,
            #79562c,
            #30251e 62%,
            #171418
          );
        }
        .feelings-occasion-congratulations .feelings-core {
          border-radius: 16px;
          border: 2px solid #e9c879;
          background: #8b632f55;
        }
        .feelings-occasion-congratulations .feeling-planet {
          border-radius: 12px;
          border-color: #f2d18a66;
          background: #f3ce7820;
        }
        .feelings-occasion-graduation {
          background: linear-gradient(180deg, #29465c, #1c3042 65%, #151f2b);
        }
        .feelings-occasion-graduation .feelings-orbit-ring {
          border-radius: 10px;
          rotate: 45deg;
          border-color: #a9d9ef55;
        }
        .feelings-occasion-graduation .feelings-core {
          border-radius: 12px;
          background: #47728b77;
        }
        .feelings-occasion-graduation .feeling-planet {
          border-radius: 8px;
          background: #b4d8e91c;
        }
        .feelings-occasion-appreciation {
          background: radial-gradient(
            ellipse at 50% 45%,
            #536342,
            #28372c 65%,
            #18221d
          );
        }
        .feelings-occasion-appreciation .feelings-orbit-ring {
          border-style: dotted;
          border-color: #d5dfa766;
        }
        .feelings-occasion-appreciation .feelings-core {
          border-radius: 45% 45% 12px 12px;
          background: #8da36a44;
        }
        .feelings-occasion-appreciation .feeling-planet {
          border-radius: 50% 50% 12px 12px;
          background: #d9e5b01c;
        }
        .feelings-occasion-proposal {
          background: radial-gradient(
            ellipse at 50% 45%,
            #60374f,
            #291b31 65%,
            #120e1a
          );
        }
        .feelings-occasion-proposal .feelings-orbit-ring {
          border-color: #f3c7db66;
        }
        .feelings-occasion-proposal .feelings-core {
          border-radius: 50%;
          width: 170px;
          height: 170px;
          background: radial-gradient(circle, #a65b7b77, #42233e);
        }
        .feelings-occasion-proposal .feeling-planet {
          border-radius: 50%;
          background: #f5c3d51f;
        }
        .feelings-occasion-memory {
          background: linear-gradient(145deg, #594a38, #34302a 60%, #1c2022);
        }
        .feelings-occasion-memory .feelings-orbit-ring {
          border-style: dotted;
          border-color: #e0cba077;
          animation: none;
        }
        .feelings-occasion-memory .feelings-core {
          border-radius: 8px;
          background: #bca77a22;
          box-shadow: none;
        }
        .feelings-occasion-memory .feeling-planet {
          border-radius: 8px;
          background: #e0cba01c;
          animation: none;
        }
        @media (max-width: 560px) {
          .feelings-intro {
            margin-top: 48px;
          }
          .feelings-orbit {
            width: 94vw;
            height: 94vw;
            min-height: 300px;
          }
          .feelings-core {
            width: 110px;
            height: 110px;
          }
          .feelings-core b {
            font-size: 13px;
          }
          .feeling-planet {
            min-width: 68px;
            padding: 7px 8px;
          }
          .feeling-planet small {
            font-size: 7px;
          }
          .feelings-header {
            font-size: 6px;
            letter-spacing: 1px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .feelings-orbit-ring,
          .feeling-planet {
            animation: none;
          }
          .feeling-reveal {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* APPRECIATION EXPERIENCE                                                    */
/* -------------------------------------------------------------------------- */

function AppreciationExperience({
  content,
  branded,
  opened,
  setOpened,
  revealed,
  setRevealed,
  personalPhotos,
}: ExperienceProps) {
  return (
    <div className={`appreciation-site appreciation-${content.theme}`}>
      <div className="appreciation-glow appreciation-glow-one" />
      <div className="appreciation-glow appreciation-glow-two" />

      <header className="appreciation-header">
        <span className="appreciation-brand">
          {branded ? (
            <>
              YELEBE <i>♥</i>
            </>
          ) : (
            "A NOTE OF GRATITUDE"
          )}
        </span>
        <span>FOR ALL THE LITTLE THINGS</span>
      </header>

      {!opened ? (
        <section className="appreciation-cover">
          <div className="appreciation-particles" aria-hidden="true">
            {decorations.map((item, index) => (
              <span
                key={index}
                style={
                  {
                    left: item.left,
                    "--delay": item.delay,
                    "--size": item.size,
                  } as CSSProperties
                }
              >
                {item.symbol}
              </span>
            ))}
          </div>

          <div className="appreciation-emblem">
            <Heart size={48} strokeWidth={1.15} />
            <span>✦</span>
          </div>

          <span className="appreciation-eyebrow">
            A LITTLE SOMETHING I OWE YOU
          </span>

          <h1>
            This is for
            <br />
            <em>{content.to}.</em>
          </h1>

          <p className="appreciation-cover-message">
            {content.opening ||
              "Some people make life brighter simply by being in it. I hope these little words remind you how much that means."}
          </p>

          <button
            type="button"
            className="appreciation-open-button"
            onClick={() => setOpened(true)}
          >
            <Mail size={17} />
            REVEAL MY THANKS
          </button>

          <small>A heartfelt note from {content.from}</small>

          <div className="appreciation-scroll-hint">
            <span>THERE IS SOMETHING I WANT YOU TO KNOW</span>
            <ArrowDown size={15} />
          </div>
        </section>
      ) : (
        <div className="appreciation-content">
          <section className="appreciation-hero">
            <div className="appreciation-hero-symbol">
              <Flower2 size={38} strokeWidth={1.15} />
            </div>

            <span className="appreciation-eyebrow">A NOTE FROM THE HEART</span>

            <h1>
              Thank you,
              <br />
              <em>{content.to}.</em>
            </h1>

            <p>
              {content.opening ||
                "I may not say it often enough, but I notice the little things you do. And they mean more than you know."}
            </p>
            <div className="appreciation-star-line">✦　✧　♡　✧　✦</div>
          </section>

          <section className="appreciation-reasons">
            <span className="appreciation-eyebrow">
              WHAT I WANT YOU TO REMEMBER
            </span>
            <h2>Some things should never go unsaid.</h2>

            <div className="appreciation-reason-grid">
              <article>
                <span className="appreciation-reason-number">01</span>
                <Heart size={23} />
                <h3>Your kindness</h3>
                <p>
                  The care you show, even in the smallest moments, leaves a mark
                  that words cannot fully describe.
                </p>
              </article>
              <article>
                <span className="appreciation-reason-number">02</span>
                <Flower2 size={23} />
                <h3>Your presence</h3>
                <p>
                  You make ordinary days feel a little lighter just by being
                  yourself.
                </p>
              </article>
              <article>
                <span className="appreciation-reason-number">03</span>
                <Sparkles size={23} />
                <h3>The little things</h3>
                <p>
                  The thoughtful gestures, the time, and the effort never go
                  unnoticed.
                </p>
              </article>
            </div>
          </section>

          <article className="appreciation-letter">
            <div className="appreciation-letter-mark">“</div>
            <span className="appreciation-eyebrow">
              A PERSONAL MESSAGE FROM {content.from.toUpperCase()}
            </span>
            <h2>More than a simple thank you.</h2>
            <p className="appreciation-letter-message">
              {content.message ||
                "Thank you for being there, for every kind word, every thoughtful action, and every moment you made better without even realizing it. I appreciate the person you are and the difference you make. I might not always find the right words to express it, but please know that none of it is taken for granted. You are appreciated, today and always."}
            </p>
            <div className="appreciation-letter-signature">
              <span>With a grateful heart,</span>
              <strong>{content.from}</strong>
            </div>
          </article>

          {personalPhotos.length > 0 ? (
            <section className="appreciation-gallery">
              <span className="appreciation-eyebrow">MOMENTS I TREASURE</span>
              <h2>Little memories. A lot of meaning.</h2>
              <p>Some moments deserve to stay close.</p>

              <div className="appreciation-photo-grid">
                {personalPhotos.map((photo, index) => (
                  <figure
                    className={`appreciation-photo appreciation-photo-${index % 3}`}
                    key={photo.id}
                  >
                    <img
                      src={photo.url}
                      alt={photo.alt || photo.caption || "A treasured memory"}
                    />
                    {photo.caption && <figcaption>{photo.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </section>
          ) : (
            <section className="appreciation-memory-placeholder">
              <div className="appreciation-placeholder-stars">✦　✧　✦</div>
              <div className="appreciation-placeholder-icon">
                <Heart size={35} strokeWidth={1.2} />
              </div>
              {branded ? (
                <>
                  <strong>YELEBE</strong>
                  <span>Make every moment mean more.</span>
                </>
              ) : (
                <>
                  <strong>WITH GRATITUDE</strong>
                  <span>Some memories are felt more than seen.</span>
                </>
              )}
            </section>
          )}

          <section className="appreciation-gratitude-note">
            <span className="appreciation-eyebrow">
              A REMINDER FOR ANOTHER DAY
            </span>
            <h2>Never doubt the good you bring into the world.</h2>
            <p>
              You matter. Your kindness matters. And the way you make people
              feel matters more than you may ever know.
            </p>
            <div className="appreciation-gratitude-flourish">♡　✦　♡</div>
          </section>

          {content.reveal && (
            <section className="appreciation-surprise">
              <div className="appreciation-surprise-icon">
                <Sparkles size={30} />
              </div>
              <span className="appreciation-eyebrow">ONE MORE THING</span>
              <h2>There is something else I want to tell you.</h2>
              {revealed ? (
                <div className="appreciation-revealed-message">
                  {content.reveal}
                </div>
              ) : (
                <button
                  type="button"
                  className="appreciation-reveal-button"
                  onClick={() => setRevealed(true)}
                >
                  Open your little surprise
                  <ArrowDown size={16} />
                </button>
              )}
            </section>
          )}

          {content.effects.musicUrl && (
            <div className="appreciation-audio">
              <Music2 size={18} />
              <audio controls loop src={content.effects.musicUrl}>
                Your browser does not support audio playback.
              </audio>
            </div>
          )}

          <section className="appreciation-finale">
            <div className="appreciation-finale-symbol">♡</div>
            <span className="appreciation-eyebrow">AND I MEAN EVERY WORD</span>
            <h2>
              {content.closing ||
                "If I have not said it enough, let me say it once more: thank you for being you. You are appreciated more than words can hold."}
            </h2>
            <p>
              {branded
                ? "A little gratitude, shared with love on Yelebe."
                : "With sincere appreciation, always."}
            </p>
            <span className="appreciation-finale-signature">
              {content.from}
            </span>
          </section>
        </div>
      )}

      <style jsx>{`
        .appreciation-site {
          --appreciation-accent: #e7bd83;
          --appreciation-soft: #f5dfc1;
          position: relative;
          isolation: isolate;
          overflow: hidden;
          min-height: 100vh;
          padding: 0 22px;
          color: #fff8ed;
          background:
            radial-gradient(ellipse at 50% 0%, #78533d 0%, transparent 48%),
            linear-gradient(155deg, #211c1b, #443129 54%, #211b1d);
        }

        .appreciation-glow {
          position: absolute;
          z-index: -1;
          width: 350px;
          height: 350px;
          border-radius: 50%;
          filter: blur(110px);
          opacity: 0.16;
          pointer-events: none;
        }

        .appreciation-glow-one {
          top: 10%;
          left: -220px;
          background: var(--appreciation-accent);
        }

        .appreciation-glow-two {
          top: 55%;
          right: -220px;
          background: #bd8b72;
        }

        .appreciation-header {
          position: relative;
          z-index: 2;
          max-width: 1050px;
          margin: auto;
          padding: 26px 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          color: #ffffff9c;
          font-size: 9px;
          letter-spacing: 2.5px;
        }

        .appreciation-brand {
          color: #fff;
          font-weight: 800;
          letter-spacing: 3px;
        }

        .appreciation-brand i {
          color: var(--appreciation-accent);
          font-style: normal;
        }

        .appreciation-cover {
          position: relative;
          min-height: min(790px, calc(100svh - 80px));
          padding: 65px 12px 100px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
        }

        .appreciation-particles {
          position: absolute;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .appreciation-particles span {
          position: absolute;
          bottom: -45px;
          color: var(--appreciation-accent);
          font-size: var(--size);
          opacity: 0;
          animation: appreciationFloat 15s linear infinite;
          animation-delay: var(--delay);
        }

        .appreciation-emblem {
          position: relative;
          width: 128px;
          height: 128px;
          display: grid;
          place-items: center;
          margin-bottom: 40px;
          color: var(--appreciation-accent);
          border: 1px solid #e7bd8388;
          border-radius: 50%;
          background:
            radial-gradient(circle, #e7bd8322, transparent 70%), #ffffff08;
          box-shadow:
            0 0 0 12px #e7bd830b,
            0 0 0 25px #e7bd8306,
            0 0 75px #e7bd8330;
          animation: appreciationPulse 4.5s ease-in-out infinite;
        }

        .appreciation-emblem span {
          position: absolute;
          right: 15px;
          bottom: 14px;
          font-size: 18px;
        }

        .appreciation-eyebrow {
          color: var(--appreciation-accent);
          font-size: 9px;
          letter-spacing: 3.2px;
          line-height: 1.8;
          text-transform: uppercase;
        }

        .appreciation-cover h1 {
          margin: 22px auto;
          max-width: 900px;
          color: #fff8ed;
          font: 500 clamp(54px, 10vw, 100px)/1.08 var(--serif);
          overflow-wrap: anywhere;
          text-shadow: 0 10px 45px #120d1b55;
        }

        .appreciation-cover h1 em,
        .appreciation-hero h1 em {
          color: var(--appreciation-accent);
          font-weight: 400;
        }

        .appreciation-cover-message {
          max-width: 590px;
          color: #f0dfcf;
          font: italic clamp(17px, 3vw, 21px)/1.85 var(--serif);
          white-space: pre-wrap;
        }

        .appreciation-open-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 39px;
          padding: 18px 27px;
          color: #30231c;
          background: linear-gradient(120deg, #f5d8ad, #d5a66e);
          border: 1px solid #ffe7c5;
          border-radius: 4px;
          box-shadow: 0 12px 40px #120d1b55;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 2px;
          cursor: pointer;
          transition:
            transform 0.3s ease,
            box-shadow 0.3s ease;
        }

        .appreciation-open-button:hover {
          transform: translateY(-4px);
          box-shadow: 0 18px 50px #120d1b77;
        }

        .appreciation-cover small {
          margin-top: 25px;
          color: #ffffff9c;
          font: italic 13px var(--serif);
        }

        .appreciation-scroll-hint {
          position: absolute;
          bottom: 22px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 9px;
          color: #ffffff85;
          font-size: 8px;
          letter-spacing: 2px;
        }

        .appreciation-scroll-hint svg {
          color: var(--appreciation-accent);
          animation: appreciationNudge 2s ease-in-out infinite;
        }

        .appreciation-content {
          max-width: 940px;
          margin: 30px auto 100px;
          animation: appreciationEnter 0.9s ease both;
        }

        .appreciation-hero {
          padding: 65px 10px 85px;
          text-align: center;
        }

        .appreciation-hero-symbol {
          width: 88px;
          height: 88px;
          margin: 0 auto 30px;
          display: grid;
          place-items: center;
          color: var(--appreciation-accent);
          border: 1px solid #ffffff35;
          border-radius: 50%;
          background: #ffffff0a;
          box-shadow: 0 0 45px #e7bd8320;
        }

        .appreciation-hero h1 {
          margin: 22px auto;
          color: #fff8ed;
          font: 500 clamp(43px, 8vw, 76px)/1.15 var(--serif);
        }

        .appreciation-hero > p {
          max-width: 650px;
          margin: auto;
          color: #f0dfcf;
          font: italic 18px/1.9 var(--serif);
          white-space: pre-wrap;
        }

        .appreciation-star-line {
          margin-top: 34px;
          color: var(--appreciation-accent);
          letter-spacing: 7px;
        }

        .appreciation-reasons {
          margin: 15px auto 0;
          padding: 70px 0;
          text-align: center;
          border-top: 1px solid #ffffff22;
          border-bottom: 1px solid #ffffff22;
        }

        .appreciation-reasons > h2 {
          max-width: 650px;
          margin: 18px auto 38px;
          color: #fff8ed;
          font: 500 clamp(32px, 5vw, 47px)/1.2 var(--serif);
        }

        .appreciation-reason-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
          text-align: left;
        }

        .appreciation-reason-grid article {
          position: relative;
          min-height: 225px;
          padding: 28px 23px;
          border: 1px solid #e7bd8340;
          background: linear-gradient(145deg, #ffffff0d, #ffffff04);
        }

        .appreciation-reason-number {
          position: absolute;
          top: 24px;
          right: 22px;
          color: #e7bd83a0;
          font-size: 10px;
          letter-spacing: 2px;
        }

        .appreciation-reason-grid svg {
          color: var(--appreciation-accent);
        }

        .appreciation-reason-grid h3 {
          margin: 23px 0 10px;
          color: #fff8ed;
          font: 500 24px var(--serif);
        }

        .appreciation-reason-grid p {
          color: #e9d9c9;
          font: italic 14px/1.85 var(--serif);
        }

        .appreciation-letter {
          position: relative;
          max-width: 740px;
          margin: 90px auto 0;
          padding: clamp(34px, 7vw, 68px);
          overflow: hidden;
          color: #49382d;
          border: 1px solid #e5c49b;
          border-radius: 3px;
          background:
            radial-gradient(circle at 100% 0%, #f5e4ce, transparent 42%),
            #fffaf2;
          box-shadow: 0 30px 85px #120d1b45;
        }

        .appreciation-letter-mark {
          position: absolute;
          top: -20px;
          right: 20px;
          color: #c69b6d55;
          font: 150px/1 var(--serif);
        }

        .appreciation-letter h2 {
          position: relative;
          margin: 22px 0;
          color: #79553b;
          font: 500 clamp(31px, 5vw, 46px)/1.2 var(--serif);
        }

        .appreciation-letter-message {
          position: relative;
          color: #514237;
          font: 17px/2 var(--serif);
          white-space: pre-wrap;
        }

        .appreciation-letter-signature {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 7px;
          margin-top: 40px;
          color: #99703e;
          font: italic 15px var(--serif);
        }

        .appreciation-letter-signature strong {
          font-size: 23px;
          font-weight: 500;
        }

        .appreciation-gallery {
          padding: 90px 0 55px;
          text-align: center;
        }

        .appreciation-gallery h2 {
          max-width: 650px;
          margin: 18px auto;
          color: #fff8ed;
          font: 500 clamp(32px, 5vw, 47px)/1.2 var(--serif);
        }

        .appreciation-gallery > p {
          color: #e9d9c9;
          font: italic 16px/1.8 var(--serif);
        }

        .appreciation-photo-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          align-items: center;
          gap: 22px;
          margin-top: 38px;
        }

        .appreciation-photo {
          margin: 0;
          padding: 9px 9px 18px;
          background: #fffaf2;
          box-shadow: 0 18px 40px #120d1b55;
          transform: rotate(-2deg);
          transition: transform 0.35s ease;
        }

        .appreciation-photo-1 {
          transform: rotate(2deg) translateY(17px);
        }

        .appreciation-photo-2 {
          transform: rotate(-1deg) translateY(5px);
        }

        .appreciation-photo:hover {
          transform: translateY(-9px) rotate(0);
        }

        .appreciation-photo img {
          display: block;
          width: 100%;
          height: 210px;
          object-fit: cover;
        }

        .appreciation-photo figcaption {
          padding-top: 12px;
          color: #735a45;
          font: italic 12px var(--serif);
          overflow-wrap: anywhere;
        }

        .appreciation-memory-placeholder {
          position: relative;
          max-width: 650px;
          min-height: 275px;
          margin: 85px auto 35px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 15px;
          overflow: hidden;
          border: 1px solid #e7bd8355;
          border-radius: 5px;
          background:
            radial-gradient(circle at 50% 50%, #a77b5355, transparent 55%),
            linear-gradient(140deg, #4a342b, #292222);
        }

        .appreciation-placeholder-stars {
          color: var(--appreciation-accent);
          letter-spacing: 9px;
          opacity: 0.7;
        }

        .appreciation-placeholder-icon {
          color: var(--appreciation-accent);
        }

        .appreciation-memory-placeholder strong {
          color: #fff;
          font-size: 15px;
          letter-spacing: 5px;
        }

        .appreciation-memory-placeholder span {
          color: #f0dfcf;
          font: italic 14px var(--serif);
        }

        .appreciation-gratitude-note {
          margin: 85px auto;
          padding: 65px 18px;
          text-align: center;
          border-top: 1px solid #ffffff25;
          border-bottom: 1px solid #ffffff25;
        }

        .appreciation-gratitude-note h2 {
          max-width: 660px;
          margin: 20px auto;
          color: #fff8ed;
          font: 500 clamp(31px, 5vw, 46px)/1.25 var(--serif);
        }

        .appreciation-gratitude-note > p {
          max-width: 570px;
          margin: auto;
          color: #e9d9c9;
          font: italic 16px/1.9 var(--serif);
        }

        .appreciation-gratitude-flourish {
          margin-top: 30px;
          color: var(--appreciation-accent);
          letter-spacing: 8px;
          font-size: 22px;
        }

        .appreciation-surprise {
          max-width: 700px;
          margin: 85px auto;
          padding: 55px 20px;
          text-align: center;
          border-top: 1px solid #ffffff28;
          border-bottom: 1px solid #ffffff28;
        }

        .appreciation-surprise-icon {
          margin-bottom: 20px;
          color: var(--appreciation-accent);
        }

        .appreciation-surprise h2 {
          margin: 18px auto 25px;
          color: #fff8ed;
          font: 500 clamp(30px, 5vw, 43px)/1.25 var(--serif);
        }

        .appreciation-reveal-button {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          padding: 15px 23px;
          color: #30231c;
          background: linear-gradient(120deg, #f5d8ad, #d5a66e);
          border: 1px solid #ffe7c5;
          border-radius: 4px;
          cursor: pointer;
        }

        .appreciation-revealed-message {
          padding: 30px;
          color: #514237;
          border: 1px solid #e5c49b;
          background: #fffaf2;
          font: italic 18px/1.9 var(--serif);
          white-space: pre-wrap;
          animation: appreciationEnter 0.6s ease both;
        }

        .appreciation-audio {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 12px;
          margin: 40px auto;
          color: var(--appreciation-accent);
        }

        .appreciation-audio audio {
          width: min(300px, 75vw);
          height: 34px;
        }

        .appreciation-finale {
          max-width: 740px;
          margin: 80px auto 25px;
          padding: 60px 12px 30px;
          border-top: 1px solid #ffffff28;
          text-align: center;
        }

        .appreciation-finale-symbol {
          margin: 20px auto;
          color: var(--appreciation-accent);
          font: 60px/1 var(--serif);
          animation: appreciationPulse 4s ease-in-out infinite;
        }

        .appreciation-finale h2 {
          margin: 20px auto;
          color: #fff8ed;
          font: 500 clamp(31px, 5vw, 47px)/1.3 var(--serif);
        }

        .appreciation-finale p {
          margin: 20px auto;
          color: #e9d9c9;
          font: italic 15px var(--serif);
        }

        .appreciation-finale-signature {
          display: block;
          margin-top: 20px;
          color: var(--appreciation-accent);
          font: italic 20px var(--serif);
        }

        .appreciation-sunshine {
          --appreciation-accent: #f4ca83;
          background:
            radial-gradient(ellipse at 50% 0%, #8b6340 0%, transparent 50%),
            linear-gradient(155deg, #30251f, #58402e 55%, #29211e);
        }

        .appreciation-forest {
          --appreciation-accent: #c2c99a;
          background:
            radial-gradient(ellipse at 50% 0%, #536b4e 0%, transparent 50%),
            linear-gradient(155deg, #1c2922, #344337 55%, #1c2722);
        }

        .appreciation-midnight {
          --appreciation-accent: #d2b9e8;
          background:
            radial-gradient(ellipse at 50% 20%, #59436f 0%, transparent 48%),
            linear-gradient(155deg, #211b2b, #382c43 55%, #201b29);
        }

        .appreciation-rose {
          --appreciation-accent: #edb1b4;
          background:
            radial-gradient(ellipse at 50% 0%, #80505a 0%, transparent 50%),
            linear-gradient(155deg, #2b2025, #52343b 55%, #241d25);
        }

        @keyframes appreciationFloat {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 0;
          }
          15%,
          85% {
            opacity: 0.62;
          }
          100% {
            transform: translateY(-110vh) rotate(300deg);
            opacity: 0;
          }
        }

        @keyframes appreciationPulse {
          0%,
          100% {
            transform: translateY(0) scale(1);
          }
          50% {
            transform: translateY(-7px) scale(1.035);
          }
        }

        @keyframes appreciationNudge {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(5px);
          }
        }

        @keyframes appreciationEnter {
          from {
            opacity: 0;
            transform: translateY(22px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 650px) {
          .appreciation-header {
            font-size: 7px;
            letter-spacing: 1.4px;
          }

          .appreciation-cover {
            min-height: 78svh;
          }

          .appreciation-emblem {
            width: 105px;
            height: 105px;
          }

          .appreciation-reason-grid {
            grid-template-columns: 1fr;
          }

          .appreciation-reason-grid article {
            min-height: 175px;
          }

          .appreciation-photo-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }

          .appreciation-photo img {
            height: 145px;
          }

          .appreciation-letter {
            padding: 32px 24px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .appreciation-site *,
          .appreciation-site *::before,
          .appreciation-site *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* GRADUATION EXPERIENCE                                                      */
/* -------------------------------------------------------------------------- */

function GraduationExperience({
  content,
  branded,
  opened,
  setOpened,
  revealed,
  setRevealed,
  personalPhotos,
}: ExperienceProps) {
  return (
    <div className={`graduation-site graduation-${content.theme}`}>
      <div className="graduation-glow graduation-glow-one" />
      <div className="graduation-glow graduation-glow-two" />

      <header className="graduation-header">
        <span className="graduation-brand">
          {branded ? (
            <>
              YELEBE <i>♥</i>
            </>
          ) : (
            "A MILESTONE WORTH REMEMBERING"
          )}
        </span>
        <span>YOUR JOURNEY. YOUR ACHIEVEMENT.</span>
      </header>

      {!opened ? (
        <section className="graduation-cover">
          <div className="graduation-particles" aria-hidden="true">
            {decorations.map((item, index) => (
              <span
                key={index}
                style={
                  {
                    left: item.left,
                    "--delay": item.delay,
                    "--size": item.size,
                  } as CSSProperties
                }
              >
                {item.symbol}
              </span>
            ))}
          </div>

          <div className="graduation-emblem">
            <GraduationCap size={53} strokeWidth={1.2} />
            <span>✦</span>
          </div>

          <span className="graduation-eyebrow">
            TODAY, WE CELEBRATE YOUR JOURNEY
          </span>

          <h1>
            You made it,
            <br />
            <em>{content.to}!</em>
          </h1>

          <p className="graduation-cover-message">
            {content.opening ||
              "Every late night, every challenge, every moment you kept going has brought you here. This is your moment. Be proud of how far you have come."}
          </p>

          <button
            type="button"
            className="graduation-open-button"
            onClick={() => setOpened(true)}
          >
            <Sparkles size={18} />
            CELEBRATE YOUR GRADUATION
          </button>

          <small>A celebration made especially for you by {content.from}</small>

          <div className="graduation-scroll-hint">
            <span>YOUR NEXT CHAPTER STARTS HERE</span>
            <ArrowDown size={16} />
          </div>
        </section>
      ) : (
        <div className="graduation-content">
          <section className="graduation-hero">
            <div className="graduation-hero-emblem">
              <GraduationCap size={42} strokeWidth={1.2} />
            </div>

            <span className="graduation-eyebrow">
              THE DAY YOU WORKED SO HARD FOR
            </span>

            <h1>
              Congratulations,
              <br />
              <em>{content.to}!</em>
            </h1>

            <p>
              {content.opening ||
                "You did it. A chapter filled with hard work has led to a moment you will remember for the rest of your life."}
            </p>

            <div className="graduation-star-line">✦　✧　★　✧　✦</div>
          </section>

          <section className="graduation-milestone">
            <div className="graduation-milestone-top">
              <span>THE ACHIEVEMENT</span>
              <Award size={23} />
            </div>

            <div className="graduation-milestone-body">
              <div className="graduation-trophy">
                <Trophy size={43} strokeWidth={1.2} />
              </div>

              <span className="graduation-eyebrow">
                A DREAM TURNED INTO REALITY
              </span>

              <h2>This is what perseverance looks like.</h2>

              <p>
                The journey was not always easy. There were lessons, difficult
                days, sacrifices, and moments when giving up might have seemed
                easier. But you kept going. Today, that determination has
                brought you to this beautiful milestone.
              </p>

              <div className="graduation-rule">
                <span />
                <Sparkles size={17} />
                <span />
              </div>

              <strong>{content.to}</strong>
            </div>
          </section>

          <article className="graduation-letter">
            <div className="graduation-letter-decoration">✦</div>

            <span className="graduation-eyebrow">
              A PERSONAL MESSAGE FROM {content.from.toUpperCase()}
            </span>

            <h2>You should be proud of yourself.</h2>

            <p className="graduation-letter-message">
              {content.message ||
                "I hope you take a moment to look back at everything it took to reach this day. Every challenge you faced, every sacrifice you made, and every time you chose to keep moving forward mattered. You have earned this moment, and I hope you enjoy every second of it. I am so proud of you. May this achievement be the beginning of many more beautiful opportunities."}
            </p>

            <div className="graduation-letter-signature">
              <span>With pride and happiness,</span>
              <strong>{content.from}</strong>
            </div>
          </article>

          <section className="graduation-journey">
            <span className="graduation-eyebrow">
              LOOK HOW FAR YOU HAVE COME
            </span>

            <h2>One journey. Countless lessons. A beautiful achievement.</h2>

            <div className="graduation-journey-steps">
              <div>
                <span className="graduation-step-number">01</span>
                <BookOpen size={25} />
                <h3>The beginning</h3>
                <p>Every great achievement starts with a decision to begin.</p>
              </div>

              <div>
                <span className="graduation-step-number">02</span>
                <Stars size={25} />
                <h3>The journey</h3>
                <p>Every challenge helped shape the person you are today.</p>
              </div>

              <div>
                <span className="graduation-step-number">03</span>
                <Trophy size={25} />
                <h3>The achievement</h3>
                <p>
                  You kept going, and today you have every reason to celebrate.
                </p>
              </div>
            </div>
          </section>

          {personalPhotos.length > 0 ? (
            <section className="graduation-gallery">
              <span className="graduation-eyebrow">MOMENTS ALONG THE WAY</span>

              <h2>A journey worth remembering.</h2>

              <p>
                Every photograph holds a piece of the story that brought you
                here.
              </p>

              <div className="graduation-photo-grid">
                {personalPhotos.map((photo, index) => (
                  <figure
                    className={`graduation-photo graduation-photo-${index % 3}`}
                    key={photo.id}
                  >
                    <img
                      src={photo.url}
                      alt={photo.alt || photo.caption || "A special memory"}
                    />
                    {photo.caption && <figcaption>{photo.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </section>
          ) : (
            <section className="graduation-placeholder">
              <div className="graduation-placeholder-stars">✦　✧　✦</div>
              <div className="graduation-placeholder-icon">
                <GraduationCap size={39} />
              </div>

              {branded ? (
                <>
                  <strong>YELEBE</strong>
                  <span>Make every moment mean more.</span>
                </>
              ) : (
                <>
                  <strong>YOUR JOURNEY</strong>
                  <span>Every step has a story worth remembering.</span>
                </>
              )}
            </section>
          )}

          <section className="graduation-wishes">
            <span className="graduation-eyebrow">
              THE NEXT CHAPTER IS YOURS
            </span>

            <h2>May the world open beautiful doors for you.</h2>

            <div className="graduation-wish-list">
              <div>
                <span>01</span>
                <p>May you find opportunities that inspire you.</p>
              </div>
              <div>
                <span>02</span>
                <p>
                  May your courage take you places you once only dreamed of.
                </p>
              </div>
              <div>
                <span>03</span>
                <p>May you never stop learning, growing, and believing.</p>
              </div>
            </div>
          </section>

          {content.reveal && (
            <section className="graduation-surprise">
              <div className="graduation-surprise-icon">
                <Sparkles size={32} />
              </div>

              <span className="graduation-eyebrow">
                ONE MORE THING FOR THE GRADUATE
              </span>

              <h2>There is one more message waiting for you.</h2>

              {revealed ? (
                <div className="graduation-revealed-message">
                  {content.reveal}
                </div>
              ) : (
                <button
                  type="button"
                  className="graduation-reveal-button"
                  onClick={() => setRevealed(true)}
                >
                  Reveal your special message
                  <ArrowDown size={17} />
                </button>
              )}
            </section>
          )}

          {content.effects.musicUrl && (
            <div className="graduation-audio">
              <Music2 size={18} />
              <audio controls loop src={content.effects.musicUrl}>
                Your browser does not support audio playback.
              </audio>
            </div>
          )}

          <section className="graduation-finale">
            <div className="graduation-finale-stars">✦　✧　✦</div>

            <div className="graduation-finale-icon">
              <PartyPopper size={37} />
            </div>

            <h2>
              {content.closing ||
                "This is not the end of your journey. It is the beginning of everything you have worked towards. Keep shining, graduate."}
            </h2>

            <p>
              {branded
                ? "A milestone celebrated with love, on Yelebe."
                : "Always cheering for you."}
            </p>

            <span className="graduation-finale-signature">{content.from}</span>
          </section>
        </div>
      )}

      <style jsx>{`
        .graduation-site {
          --grad-accent: #f1ce88;
          --grad-light: #ffedc7;
          position: relative;
          isolation: isolate;
          overflow: hidden;
          min-height: 100vh;
          padding: 0 22px;
          color: #fff9ef;
          background:
            radial-gradient(ellipse at 50% 0%, #947044 0%, transparent 48%),
            linear-gradient(155deg, #211d22, #493a2e 55%, #211d22);
        }

        .graduation-glow {
          position: absolute;
          z-index: -1;
          width: 340px;
          height: 340px;
          border-radius: 50%;
          filter: blur(105px);
          opacity: 0.17;
          pointer-events: none;
        }

        .graduation-glow-one {
          top: 12%;
          left: -210px;
          background: var(--grad-accent);
        }

        .graduation-glow-two {
          top: 55%;
          right: -210px;
          background: #d9ad75;
        }

        .graduation-header {
          position: relative;
          z-index: 2;
          max-width: 1050px;
          margin: auto;
          padding: 26px 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          color: #ffffffa0;
          font-size: 9px;
          letter-spacing: 2.5px;
        }

        .graduation-brand {
          color: #fff;
          font-weight: 800;
          letter-spacing: 3px;
        }

        .graduation-brand i {
          color: var(--grad-accent);
          font-style: normal;
        }

        .graduation-cover {
          position: relative;
          min-height: min(790px, calc(100svh - 80px));
          padding: 65px 12px 100px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
        }

        .graduation-particles {
          position: absolute;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .graduation-particles span {
          position: absolute;
          bottom: -45px;
          color: var(--grad-accent);
          font-size: var(--size);
          opacity: 0;
          animation: graduationFloat 13s linear infinite;
          animation-delay: var(--delay);
        }

        .graduation-emblem {
          position: relative;
          width: 132px;
          height: 132px;
          display: grid;
          place-items: center;
          margin-bottom: 42px;
          color: var(--grad-accent);
          border: 1px solid #f1ce8888;
          border-radius: 50%;
          background:
            radial-gradient(circle, #f1ce8820, transparent 70%), #ffffff08;
          box-shadow:
            0 0 0 12px #f1ce880a,
            0 0 0 25px #f1ce8806,
            0 0 75px #f1ce8835;
          animation: graduationMedal 4s ease-in-out infinite;
        }

        .graduation-emblem span {
          position: absolute;
          right: 16px;
          bottom: 15px;
          font-size: 19px;
        }

        .graduation-eyebrow {
          color: var(--grad-accent);
          font-size: 9px;
          letter-spacing: 3.5px;
          line-height: 1.8;
          text-transform: uppercase;
        }

        .graduation-cover h1 {
          margin: 23px auto;
          max-width: 900px;
          color: #fff8ed;
          font: 500 clamp(52px, 10vw, 100px)/1.08 var(--serif);
          overflow-wrap: anywhere;
          text-shadow: 0 10px 45px #120d1b55;
        }

        .graduation-cover h1 em,
        .graduation-hero h1 em {
          color: var(--grad-accent);
          font-weight: 400;
        }

        .graduation-cover-message {
          max-width: 590px;
          color: #f0dfc9;
          font: italic clamp(17px, 3vw, 21px)/1.8 var(--serif);
          white-space: pre-wrap;
        }

        .graduation-open-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 13px;
          margin-top: 40px;
          padding: 18px 27px;
          color: #302216;
          background: linear-gradient(120deg, #f8d994, #d6a451);
          border: 1px solid #ffe6b5;
          border-radius: 5px;
          box-shadow: 0 12px 40px #120d1b55;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 2px;
          cursor: pointer;
          transition:
            transform 0.3s ease,
            box-shadow 0.3s ease;
        }

        .graduation-open-button:hover {
          transform: translateY(-4px);
          box-shadow: 0 18px 50px #120d1b77;
        }

        .graduation-cover small {
          margin-top: 27px;
          color: #ffffff9c;
          font: italic 13px var(--serif);
        }

        .graduation-scroll-hint {
          position: absolute;
          bottom: 22px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 9px;
          color: #ffffff85;
          font-size: 8px;
          letter-spacing: 2px;
        }

        .graduation-scroll-hint svg {
          color: var(--grad-accent);
          animation: graduationNudge 2s ease-in-out infinite;
        }

        .graduation-content {
          max-width: 940px;
          margin: 30px auto 100px;
          animation: graduationEnter 0.9s ease both;
        }

        .graduation-hero {
          padding: 65px 10px 85px;
          text-align: center;
        }

        .graduation-hero-emblem {
          width: 88px;
          height: 88px;
          margin: 0 auto 30px;
          display: grid;
          place-items: center;
          color: var(--grad-accent);
          border: 1px solid #ffffff35;
          border-radius: 50%;
          background: #ffffff0a;
          box-shadow: 0 0 45px #f1ce8820;
        }

        .graduation-hero h1 {
          margin: 22px auto;
          color: #fff8ed;
          font: 500 clamp(42px, 8vw, 76px)/1.15 var(--serif);
        }

        .graduation-hero > p {
          max-width: 650px;
          margin: auto;
          color: #f0dfc9;
          font: italic 18px/1.9 var(--serif);
          white-space: pre-wrap;
        }

        .graduation-star-line {
          margin-top: 34px;
          color: var(--grad-accent);
          letter-spacing: 7px;
        }

        .graduation-milestone {
          max-width: 760px;
          margin: 0 auto;
          overflow: hidden;
          border: 1px solid #f1ce8855;
          background:
            radial-gradient(circle at 50% 40%, #c08c4a24, transparent 50%),
            #ffffff08;
          box-shadow: 0 30px 80px #120d1b35;
        }

        .graduation-milestone-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 19px 25px;
          color: var(--grad-accent);
          border-bottom: 1px solid #f1ce8835;
          font-size: 9px;
          letter-spacing: 2.5px;
        }

        .graduation-milestone-body {
          padding: clamp(35px, 7vw, 65px) 25px;
          text-align: center;
        }

        .graduation-trophy {
          width: 92px;
          height: 92px;
          display: grid;
          place-items: center;
          margin: 0 auto 30px;
          color: #35271d;
          border-radius: 50%;
          background: linear-gradient(145deg, #ffe6aa, #c48b3f);
          box-shadow:
            0 0 0 10px #f1ce8812,
            0 15px 40px #120d1b55;
        }

        .graduation-milestone h2 {
          max-width: 580px;
          margin: 20px auto;
          color: #fff8ed;
          font: 500 clamp(30px, 5vw, 47px)/1.2 var(--serif);
        }

        .graduation-milestone-body > p {
          max-width: 570px;
          margin: auto;
          color: #e9d9c6;
          font: italic 16px/1.9 var(--serif);
        }

        .graduation-rule {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 15px;
          margin: 32px auto;
          color: var(--grad-accent);
        }

        .graduation-rule span {
          width: 65px;
          height: 1px;
          background: #f1ce8865;
        }

        .graduation-milestone-body > strong {
          color: var(--grad-accent);
          font: italic 25px var(--serif);
        }

        .graduation-letter {
          position: relative;
          max-width: 740px;
          margin: 90px auto 0;
          padding: clamp(32px, 7vw, 68px);
          overflow: hidden;
          color: #4b3a30;
          border: 1px solid #e9c78e;
          border-radius: 3px;
          background:
            radial-gradient(circle at 100% 0%, #f8e3bd, transparent 42%),
            #fffaf0;
          box-shadow: 0 30px 85px #120d1b45;
        }

        .graduation-letter-decoration {
          position: absolute;
          top: 12px;
          right: 23px;
          color: #c69b5d;
          font-size: 35px;
          opacity: 0.65;
        }

        .graduation-letter h2 {
          margin: 22px 0;
          color: #77532e;
          font: 500 clamp(31px, 5vw, 46px)/1.2 var(--serif);
        }

        .graduation-letter-message {
          color: #514237;
          font: 17px/2 var(--serif);
          white-space: pre-wrap;
        }

        .graduation-letter-signature {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 7px;
          margin-top: 40px;
          color: #99703e;
          font: italic 15px var(--serif);
        }

        .graduation-letter-signature strong {
          font-size: 23px;
          font-weight: 500;
        }

        .graduation-journey {
          margin: 100px auto 65px;
          padding: 0 10px;
          text-align: center;
        }

        .graduation-journey > h2 {
          max-width: 680px;
          margin: 18px auto 38px;
          color: #fff8ed;
          font: 500 clamp(32px, 5vw, 47px)/1.2 var(--serif);
        }

        .graduation-journey-steps {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
          text-align: left;
        }

        .graduation-journey-steps > div {
          position: relative;
          min-height: 190px;
          padding: 25px 21px;
          border: 1px solid #ffffff2a;
          background: #ffffff08;
        }

        .graduation-step-number {
          position: absolute;
          top: 20px;
          right: 20px;
          color: var(--grad-accent);
          font-size: 10px;
          letter-spacing: 2px;
        }

        .graduation-journey-steps svg {
          color: var(--grad-accent);
        }

        .graduation-journey-steps h3 {
          margin: 20px 0 10px;
          color: #fff8ed;
          font: 500 23px var(--serif);
        }

        .graduation-journey-steps p {
          color: #e9d9c6;
          font: italic 14px/1.8 var(--serif);
        }

        .graduation-gallery {
          padding: 85px 0 55px;
          text-align: center;
        }

        .graduation-gallery h2 {
          max-width: 650px;
          margin: 18px auto;
          color: #fff8ed;
          font: 500 clamp(32px, 5vw, 47px)/1.2 var(--serif);
        }

        .graduation-gallery > p {
          color: #e9d9c6;
          font: italic 16px/1.8 var(--serif);
        }

        .graduation-photo-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          align-items: center;
          gap: 22px;
          margin-top: 38px;
        }

        .graduation-photo {
          margin: 0;
          padding: 9px 9px 18px;
          background: #fffaf0;
          box-shadow: 0 18px 40px #120d1b55;
          transform: rotate(-2deg);
          transition: transform 0.35s ease;
        }

        .graduation-photo-1 {
          transform: rotate(2deg) translateY(17px);
        }

        .graduation-photo-2 {
          transform: rotate(-1deg) translateY(5px);
        }

        .graduation-photo:hover {
          transform: translateY(-9px) rotate(0);
        }

        .graduation-photo img {
          display: block;
          width: 100%;
          height: 210px;
          object-fit: cover;
        }

        .graduation-photo figcaption {
          padding-top: 12px;
          color: #735a3c;
          font: italic 12px var(--serif);
          overflow-wrap: anywhere;
        }

        .graduation-placeholder {
          position: relative;
          max-width: 650px;
          min-height: 280px;
          margin: 85px auto 35px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 15px;
          overflow: hidden;
          border: 1px solid #f1ce8855;
          border-radius: 5px;
          background:
            radial-gradient(circle at 50% 50%, #b68b4c55, transparent 55%),
            linear-gradient(140deg, #4e3b2d, #29252b);
        }

        .graduation-placeholder-stars {
          color: var(--grad-accent);
          letter-spacing: 9px;
          opacity: 0.7;
        }

        .graduation-placeholder-icon {
          color: var(--grad-accent);
        }

        .graduation-placeholder strong {
          color: #fff;
          font-size: 15px;
          letter-spacing: 5px;
        }

        .graduation-placeholder span {
          color: #f0dfc9;
          font: italic 14px var(--serif);
        }

        .graduation-wishes {
          margin: 85px auto;
          padding: 65px 10px;
          text-align: center;
          border-top: 1px solid #ffffff25;
          border-bottom: 1px solid #ffffff25;
        }

        .graduation-wishes h2 {
          max-width: 650px;
          margin: 20px auto 35px;
          color: #fff8ed;
          font: 500 clamp(31px, 5vw, 46px)/1.2 var(--serif);
        }

        .graduation-wish-list {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 13px;
          text-align: left;
        }

        .graduation-wish-list > div {
          min-height: 130px;
          padding: 23px 20px;
          border: 1px solid #ffffff2a;
          background: #ffffff08;
        }

        .graduation-wish-list span {
          color: var(--grad-accent);
          font-size: 10px;
          letter-spacing: 2px;
        }

        .graduation-wish-list p {
          margin-top: 16px;
          color: #f6e9d9;
          font: italic 15px/1.7 var(--serif);
        }

        .graduation-surprise {
          max-width: 700px;
          margin: 85px auto;
          padding: 55px 20px;
          text-align: center;
          border-top: 1px solid #ffffff28;
          border-bottom: 1px solid #ffffff28;
        }

        .graduation-surprise-icon {
          margin-bottom: 20px;
          color: var(--grad-accent);
        }

        .graduation-surprise h2 {
          margin: 18px auto 25px;
          color: #fff8ed;
          font: 500 clamp(30px, 5vw, 43px)/1.25 var(--serif);
        }

        .graduation-reveal-button {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          padding: 15px 23px;
          color: #302216;
          background: linear-gradient(120deg, #f8d994, #d6a451);
          border: 1px solid #ffe6b5;
          border-radius: 4px;
          cursor: pointer;
        }

        .graduation-revealed-message {
          padding: 30px;
          color: #514237;
          border: 1px solid #e9c78e;
          background: #fffaf0;
          font: italic 18px/1.9 var(--serif);
          white-space: pre-wrap;
          animation: graduationEnter 0.6s ease both;
        }

        .graduation-audio {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 12px;
          margin: 40px auto;
          color: var(--grad-accent);
        }

        .graduation-audio audio {
          width: min(300px, 75vw);
          height: 34px;
        }

        .graduation-finale {
          max-width: 740px;
          margin: 80px auto 25px;
          padding: 60px 12px 30px;
          border-top: 1px solid #ffffff28;
          text-align: center;
        }

        .graduation-finale-stars {
          color: var(--grad-accent);
          letter-spacing: 8px;
        }

        .graduation-finale-icon {
          margin: 25px auto;
          color: var(--grad-accent);
        }

        .graduation-finale h2 {
          margin: 20px auto;
          color: #fff8ed;
          font: 500 clamp(31px, 5vw, 47px)/1.3 var(--serif);
        }

        .graduation-finale p {
          margin: 20px auto;
          color: #e9d9c6;
          font: italic 15px var(--serif);
        }

        .graduation-finale-signature {
          display: block;
          margin-top: 20px;
          color: var(--grad-accent);
          font: italic 20px var(--serif);
        }

        .graduation-sunshine {
          --grad-accent: #f7c66d;
          background:
            radial-gradient(ellipse at 50% 0%, #a97942 0%, transparent 50%),
            linear-gradient(155deg, #38271d, #63472e 55%, #2c241f);
        }

        .graduation-forest {
          --grad-accent: #b6d19d;
          background:
            radial-gradient(ellipse at 50% 0%, #55765d 0%, transparent 50%),
            linear-gradient(155deg, #172a24, #304b39 55%, #182a25);
        }

        .graduation-midnight {
          --grad-accent: #b4c0ff;
          background:
            radial-gradient(ellipse at 50% 20%, #373d78 0%, transparent 48%),
            linear-gradient(155deg, #101326, #202747 55%, #101323);
        }

        .graduation-rose {
          --grad-accent: #f0b0c5;
          background:
            radial-gradient(ellipse at 50% 0%, #8e526d 0%, transparent 50%),
            linear-gradient(155deg, #2d1e2d, #563447 55%, #241c2a);
        }

        @keyframes graduationFloat {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 0;
          }
          15% {
            opacity: 0.65;
          }
          85% {
            opacity: 0.65;
          }
          100% {
            transform: translateY(-110vh) rotate(300deg);
            opacity: 0;
          }
        }

        @keyframes graduationMedal {
          0%,
          100% {
            transform: translateY(0) rotate(-3deg);
          }
          50% {
            transform: translateY(-9px) rotate(3deg);
          }
        }

        @keyframes graduationNudge {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(5px);
          }
        }

        @keyframes graduationEnter {
          from {
            opacity: 0;
            transform: translateY(22px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 650px) {
          .graduation-header {
            font-size: 7px;
            letter-spacing: 1.5px;
          }

          .graduation-cover {
            min-height: 78svh;
          }

          .graduation-emblem {
            width: 105px;
            height: 105px;
          }

          .graduation-photo-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }

          .graduation-photo img {
            height: 145px;
          }

          .graduation-wish-list,
          .graduation-journey-steps {
            grid-template-columns: 1fr;
          }

          .graduation-wish-list > div {
            min-height: auto;
          }

          .graduation-letter {
            padding: 32px 24px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .graduation-site *,
          .graduation-site *::before,
          .graduation-site *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* CONGRATULATIONS EXPERIENCE                                                 */
/* -------------------------------------------------------------------------- */

function CongratulationsExperience({
  content,
  branded,
  opened,
  setOpened,
  revealed,
  setRevealed,
  personalPhotos,
}: ExperienceProps) {
  return (
    <div className={`congrats-site congrats-${content.theme}`}>
      <div className="congrats-glow congrats-glow-one" />
      <div className="congrats-glow congrats-glow-two" />

      <header className="congrats-header">
        <span className="congrats-brand">
          {branded ? (
            <>
              YELEBE <i>♥</i>
            </>
          ) : (
            "A MOMENT TO CELEBRATE"
          )}
        </span>
        <span>YOUR MOMENT. YOUR ACHIEVEMENT.</span>
      </header>

      {!opened ? (
        <section className="congrats-cover">
          <div className="congrats-confetti" aria-hidden="true">
            {decorations.map((item, index) => (
              <span
                key={index}
                style={
                  {
                    left: item.left,
                    "--delay": item.delay,
                    "--size": item.size,
                  } as CSSProperties
                }
              >
                {item.symbol}
              </span>
            ))}
          </div>

          <div className="congrats-medal">
            <Trophy size={48} strokeWidth={1.2} />
            <span>✦</span>
          </div>

          <span className="congrats-eyebrow">
            THIS MOMENT DESERVES TO BE CELEBRATED
          </span>

          <h1>
            Look at
            <br />
            <em>you, {content.to}.</em>
          </h1>

          <p className="congrats-cover-message">
            {content.opening ||
              "Your hard work, dedication, and determination brought you here. Today, we celebrate you."}
          </p>

          <button
            type="button"
            className="congrats-open-button"
            onClick={() => setOpened(true)}
          >
            <Sparkles size={17} />
            YOUR CELEBRATION STARTS HERE
          </button>

          <small>A celebration made especially for you by {content.from}</small>

          <div className="congrats-scroll-hint">
            <span>THERE'S SOMETHING WAITING FOR YOU</span>
            <ArrowDown size={15} />
          </div>
        </section>
      ) : (
        <div className="congrats-content">
          <section className="congrats-hero">
            <div className="congrats-hero-symbol">
              <PartyPopper size={35} strokeWidth={1.2} />
            </div>

            <span className="congrats-eyebrow">A MOMENT WORTH CELEBRATING</span>

            <h1>
              Congratulations,
              <br />
              <em>{content.to}!</em>
            </h1>

            <p>
              {content.opening ||
                "You did it. And I hope you take a moment to appreciate just how far you've come."}
            </p>

            <div className="congrats-star-line">✦　✧　★　✧　✦</div>
          </section>

          <section className="congrats-achievement">
            <div className="congrats-achievement-top">
              <span>THE SPOTLIGHT IS YOURS</span>
              <Award size={23} />
            </div>

            <div className="congrats-achievement-body">
              <div className="congrats-achievement-icon">
                <Trophy size={37} strokeWidth={1.2} />
              </div>

              <span className="congrats-achievement-kicker">
                YOU MADE IT HAPPEN
              </span>

              <h2>This is what dedication looks like.</h2>

              <p>
                Every step, every challenge, every moment you chose not to give
                up has brought you to this beautiful milestone.
              </p>

              <div className="congrats-achievement-rule">
                <span />
                <Sparkles size={15} />
                <span />
              </div>

              <strong>{content.to}</strong>
            </div>
          </section>

          <article className="congrats-letter">
            <div className="congrats-letter-decoration">✦</div>

            <span className="congrats-eyebrow">
              A PERSONAL MESSAGE FROM {content.from.toUpperCase()}
            </span>

            <h2>I'm so happy for you.</h2>

            <p className="congrats-letter-message">
              {content.message ||
                "I hope you know how proud I am of you. This achievement is a reflection of your effort, patience, and determination. You deserve to enjoy every second of this moment. Keep believing in yourself, because this is only the beginning of even more beautiful things."}
            </p>

            <div className="congrats-letter-signature">
              <span>Celebrating you,</span>
              <strong>{content.from}</strong>
            </div>
          </article>

          {personalPhotos.length > 0 ? (
            <section className="congrats-gallery">
              <span className="congrats-eyebrow">MOMENTS ALONG THE WAY</span>
              <h2>The journey deserves a place in the spotlight.</h2>
              <p>Every memory is part of the story that brought you here.</p>

              <div className="congrats-photo-grid">
                {personalPhotos.map((photo, index) => (
                  <figure
                    className={`congrats-photo congrats-photo-${index % 3}`}
                    key={photo.id}
                  >
                    <img
                      src={photo.url}
                      alt={photo.alt || photo.caption || "A special memory"}
                    />
                    {photo.caption && <figcaption>{photo.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </section>
          ) : (
            <section className="congrats-memory-placeholder">
              <div className="congrats-placeholder-stars">✦　✧　✦</div>
              <div className="congrats-placeholder-icon">
                <Stars size={34} />
              </div>

              {branded ? (
                <>
                  <strong>YELEBE</strong>
                  <span>Make every moment mean more.</span>
                </>
              ) : (
                <>
                  <strong>YOUR JOURNEY</strong>
                  <span>Every step has a story worth remembering.</span>
                </>
              )}
            </section>
          )}

          <section className="congrats-wishes">
            <span className="congrats-eyebrow">
              AND THIS IS JUST THE BEGINNING
            </span>

            <h2>May this be one of many reasons to celebrate.</h2>

            <div className="congrats-wish-list">
              <div>
                <span>01</span>
                <p>More opportunities to shine.</p>
              </div>
              <div>
                <span>02</span>
                <p>More dreams turning into reality.</p>
              </div>
              <div>
                <span>03</span>
                <p>More moments that make you proud.</p>
              </div>
            </div>
          </section>

          {content.reveal && (
            <section className="congrats-surprise">
              <div className="congrats-surprise-icon">
                <Sparkles size={30} />
              </div>

              <span className="congrats-eyebrow">
                YOUR CELEBRATION ISN'T OVER
              </span>

              <h2>There's one more thing waiting for you.</h2>

              {revealed ? (
                <div className="congrats-revealed-message">
                  {content.reveal}
                </div>
              ) : (
                <button
                  type="button"
                  className="congrats-reveal-button"
                  onClick={() => setRevealed(true)}
                >
                  Reveal your special message
                  <ArrowDown size={17} />
                </button>
              )}
            </section>
          )}

          {content.effects.musicUrl && (
            <div className="congrats-audio">
              <Music2 size={18} />
              <audio controls loop src={content.effects.musicUrl}>
                Your browser does not support audio playback.
              </audio>
            </div>
          )}

          <section className="congrats-finale">
            <div className="congrats-finale-stars">✦　✧　✦</div>
            <div className="congrats-finale-icon">
              <Heart size={32} />
            </div>

            <h2>
              {content.closing ||
                "Never stop believing in what you can achieve. The world has so much more waiting for you."}
            </h2>

            <p>
              {branded
                ? "A celebration made with love, on Yelebe."
                : "Always cheering for you."}
            </p>

            <span className="congrats-finale-signature">{content.from}</span>
          </section>
        </div>
      )}

      <style jsx>{`
        .congrats-site {
          --congrats-accent: #f3c879;
          position: relative;
          isolation: isolate;
          overflow: hidden;
          min-height: 100vh;
          padding: 0 22px;
          color: #fff9ef;
          background:
            radial-gradient(ellipse at 50% 0%, #926b43 0%, transparent 48%),
            linear-gradient(155deg, #251e24, #49372d 55%, #211e24);
        }

        .congrats-glow {
          position: absolute;
          z-index: -1;
          width: 340px;
          height: 340px;
          border-radius: 50%;
          filter: blur(105px);
          opacity: 0.17;
          pointer-events: none;
        }

        .congrats-glow-one {
          top: 12%;
          left: -210px;
          background: var(--congrats-accent);
        }

        .congrats-glow-two {
          top: 55%;
          right: -210px;
          background: #e6a5a1;
        }

        .congrats-header {
          position: relative;
          z-index: 2;
          max-width: 1050px;
          margin: auto;
          padding: 26px 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          color: #ffffffa0;
          font-size: 9px;
          letter-spacing: 2.5px;
        }

        .congrats-brand {
          color: #fff;
          font-weight: 800;
          letter-spacing: 3px;
        }

        .congrats-brand i {
          color: var(--congrats-accent);
          font-style: normal;
        }

        .congrats-cover {
          position: relative;
          min-height: min(790px, calc(100svh - 80px));
          padding: 65px 12px 100px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
        }

        .congrats-confetti {
          position: absolute;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .congrats-confetti span {
          position: absolute;
          bottom: -45px;
          color: var(--congrats-accent);
          font-size: var(--size);
          opacity: 0;
          animation: congratsFloat 13s linear infinite;
          animation-delay: var(--delay);
        }

        .congrats-medal {
          position: relative;
          width: 125px;
          height: 125px;
          display: grid;
          place-items: center;
          margin-bottom: 42px;
          color: var(--congrats-accent);
          border: 1px solid #f3c87988;
          border-radius: 50%;
          background: #ffffff08;
          box-shadow:
            0 0 0 12px #f3c8790a,
            0 0 0 25px #f3c87906,
            0 0 75px #f3c87935;
          animation: congratsMedal 4s ease-in-out infinite;
        }

        .congrats-medal span {
          position: absolute;
          right: 18px;
          bottom: 17px;
          font-size: 17px;
        }

        .congrats-eyebrow {
          color: var(--congrats-accent);
          font-size: 9px;
          letter-spacing: 3.5px;
          line-height: 1.8;
          text-transform: uppercase;
        }

        .congrats-cover h1 {
          margin: 23px auto;
          max-width: 900px;
          color: #fff8ed;
          font: 500 clamp(52px, 10vw, 100px)/1.08 var(--serif);
          overflow-wrap: anywhere;
        }

        .congrats-cover h1 em,
        .congrats-hero h1 em {
          color: var(--congrats-accent);
          font-weight: 400;
        }

        .congrats-cover-message {
          max-width: 590px;
          color: #f0dfc9;
          font: italic clamp(17px, 3vw, 21px)/1.8 var(--serif);
          white-space: pre-wrap;
        }

        .congrats-open-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 13px;
          margin-top: 40px;
          padding: 18px 27px;
          color: #302216;
          background: linear-gradient(120deg, #f8d994, #d6a451);
          border: 1px solid #ffe6b5;
          border-radius: 5px;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 2px;
          cursor: pointer;
        }

        .congrats-cover small {
          margin-top: 27px;
          color: #ffffff9c;
          font: italic 13px var(--serif);
        }

        .congrats-scroll-hint {
          position: absolute;
          bottom: 22px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 9px;
          color: #ffffff85;
          font-size: 8px;
          letter-spacing: 2px;
        }

        .congrats-scroll-hint svg {
          color: var(--congrats-accent);
        }

        .congrats-content {
          max-width: 940px;
          margin: 30px auto 100px;
          animation: congratsEnter 0.9s ease both;
        }

        .congrats-hero {
          padding: 65px 10px 85px;
          text-align: center;
        }

        .congrats-hero-symbol {
          width: 82px;
          height: 82px;
          margin: 0 auto 30px;
          display: grid;
          place-items: center;
          color: var(--congrats-accent);
          border: 1px solid #ffffff35;
          border-radius: 50%;
          background: #ffffff0a;
        }

        .congrats-hero h1 {
          margin: 22px auto;
          color: #fff8ed;
          font: 500 clamp(42px, 8vw, 76px)/1.15 var(--serif);
        }

        .congrats-hero > p {
          max-width: 650px;
          margin: auto;
          color: #f0dfc9;
          font: italic 18px/1.9 var(--serif);
          white-space: pre-wrap;
        }

        .congrats-star-line {
          margin-top: 34px;
          color: var(--congrats-accent);
          letter-spacing: 7px;
        }

        .congrats-achievement {
          max-width: 760px;
          margin: 0 auto;
          overflow: hidden;
          border: 1px solid #f3c87955;
          background: #ffffff08;
          box-shadow: 0 30px 80px #120d1b35;
        }

        .congrats-achievement-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 19px 25px;
          color: var(--congrats-accent);
          border-bottom: 1px solid #f3c87935;
          font-size: 9px;
          letter-spacing: 2.5px;
        }

        .congrats-achievement-body {
          padding: clamp(35px, 7vw, 65px) 25px;
          text-align: center;
        }

        .congrats-achievement-icon {
          width: 92px;
          height: 92px;
          display: grid;
          place-items: center;
          margin: 0 auto 30px;
          color: #35271d;
          border-radius: 50%;
          background: linear-gradient(145deg, #ffe6aa, #c48b3f);
        }

        .congrats-achievement-kicker {
          color: var(--congrats-accent);
          font-size: 9px;
          letter-spacing: 3px;
        }

        .congrats-achievement h2 {
          max-width: 580px;
          margin: 20px auto;
          color: #fff8ed;
          font: 500 clamp(30px, 5vw, 47px)/1.2 var(--serif);
        }

        .congrats-achievement-body > p {
          max-width: 540px;
          margin: auto;
          color: #e9d9c6;
          font: italic 16px/1.9 var(--serif);
        }

        .congrats-achievement-rule {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 15px;
          margin: 32px auto;
          color: var(--congrats-accent);
        }

        .congrats-achievement-rule span {
          width: 65px;
          height: 1px;
          background: #f3c87965;
        }

        .congrats-achievement-body > strong {
          color: var(--congrats-accent);
          font: italic 25px var(--serif);
        }

        .congrats-letter {
          position: relative;
          max-width: 740px;
          margin: 90px auto 0;
          padding: clamp(32px, 7vw, 68px);
          overflow: hidden;
          color: #4b3a30;
          border: 1px solid #e9c78e;
          background: #fffaf0;
          box-shadow: 0 30px 85px #120d1b45;
        }

        .congrats-letter-decoration {
          position: absolute;
          top: 12px;
          right: 23px;
          color: #c69b5d;
          font-size: 35px;
        }

        .congrats-letter h2 {
          margin: 22px 0;
          color: #77532e;
          font: 500 clamp(31px, 5vw, 46px)/1.2 var(--serif);
        }

        .congrats-letter-message {
          color: #514237;
          font: 17px/2 var(--serif);
          white-space: pre-wrap;
        }

        .congrats-letter-signature {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 7px;
          margin-top: 40px;
          color: #99703e;
          font: italic 15px var(--serif);
        }

        .congrats-letter-signature strong {
          font-size: 23px;
          font-weight: 500;
        }

        .congrats-gallery {
          padding: 100px 0 55px;
          text-align: center;
        }

        .congrats-gallery h2 {
          max-width: 650px;
          margin: 18px auto;
          color: #fff8ed;
          font: 500 clamp(32px, 5vw, 47px)/1.2 var(--serif);
        }

        .congrats-gallery > p {
          color: #e9d9c6;
          font: italic 16px/1.8 var(--serif);
        }

        .congrats-photo-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          align-items: center;
          gap: 22px;
          margin-top: 38px;
        }

        .congrats-photo {
          margin: 0;
          padding: 9px 9px 18px;
          background: #fffaf0;
          box-shadow: 0 18px 40px #120d1b55;
          transform: rotate(-2deg);
          transition: transform 0.35s ease;
        }

        .congrats-photo-1 {
          transform: rotate(2deg) translateY(17px);
        }

        .congrats-photo-2 {
          transform: rotate(-1deg) translateY(5px);
        }

        .congrats-photo:hover {
          transform: translateY(-9px) rotate(0);
        }

        .congrats-photo img {
          display: block;
          width: 100%;
          height: 210px;
          object-fit: cover;
        }

        .congrats-photo figcaption {
          padding-top: 12px;
          color: #735a3c;
          font: italic 12px var(--serif);
          overflow-wrap: anywhere;
        }

        .congrats-memory-placeholder {
          position: relative;
          max-width: 650px;
          min-height: 280px;
          margin: 85px auto 35px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 15px;
          overflow: hidden;
          border: 1px solid #f3c87955;
          background: linear-gradient(140deg, #4e3b2d, #29252b);
        }

        .congrats-placeholder-stars {
          color: var(--congrats-accent);
          letter-spacing: 9px;
        }

        .congrats-placeholder-icon {
          color: var(--congrats-accent);
        }

        .congrats-memory-placeholder strong {
          color: #fff;
          font-size: 15px;
          letter-spacing: 5px;
        }

        .congrats-memory-placeholder span {
          color: #f0dfc9;
          font: italic 14px var(--serif);
        }

        .congrats-wishes {
          margin: 85px auto;
          padding: 65px 10px;
          text-align: center;
          border-top: 1px solid #ffffff25;
          border-bottom: 1px solid #ffffff25;
        }

        .congrats-wishes h2 {
          max-width: 650px;
          margin: 20px auto 35px;
          color: #fff8ed;
          font: 500 clamp(31px, 5vw, 46px)/1.2 var(--serif);
        }

        .congrats-wish-list {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 13px;
          text-align: left;
        }

        .congrats-wish-list > div {
          min-height: 130px;
          padding: 23px 20px;
          border: 1px solid #ffffff2a;
          background: #ffffff08;
        }

        .congrats-wish-list span {
          color: var(--congrats-accent);
          font-size: 10px;
          letter-spacing: 2px;
        }

        .congrats-wish-list p {
          margin-top: 16px;
          color: #f6e9d9;
          font: italic 15px/1.7 var(--serif);
        }

        .congrats-surprise {
          max-width: 700px;
          margin: 85px auto;
          padding: 55px 20px;
          text-align: center;
          border-top: 1px solid #ffffff28;
          border-bottom: 1px solid #ffffff28;
        }

        .congrats-surprise-icon {
          margin-bottom: 20px;
          color: var(--congrats-accent);
        }

        .congrats-surprise h2 {
          margin: 18px auto 25px;
          color: #fff8ed;
          font: 500 clamp(30px, 5vw, 43px)/1.25 var(--serif);
        }

        .congrats-reveal-button {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          padding: 15px 23px;
          color: #302216;
          background: linear-gradient(120deg, #f8d994, #d6a451);
          border: 1px solid #ffe6b5;
          border-radius: 4px;
          cursor: pointer;
        }

        .congrats-revealed-message {
          padding: 30px;
          color: #514237;
          border: 1px solid #e9c78e;
          background: #fffaf0;
          font: italic 18px/1.9 var(--serif);
          white-space: pre-wrap;
          animation: congratsEnter 0.6s ease both;
        }

        .congrats-audio {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 12px;
          margin: 40px auto;
          color: var(--congrats-accent);
        }

        .congrats-audio audio {
          width: min(300px, 75vw);
          height: 34px;
        }

        .congrats-finale {
          max-width: 740px;
          margin: 80px auto 25px;
          padding: 60px 12px 30px;
          border-top: 1px solid #ffffff28;
          text-align: center;
        }

        .congrats-finale-stars {
          color: var(--congrats-accent);
          letter-spacing: 8px;
        }

        .congrats-finale-icon {
          margin: 25px auto;
          color: var(--congrats-accent);
        }

        .congrats-finale h2 {
          margin: 20px auto;
          color: #fff8ed;
          font: 500 clamp(31px, 5vw, 47px)/1.3 var(--serif);
        }

        .congrats-finale p {
          margin: 20px auto;
          color: #e9d9c6;
          font: italic 15px var(--serif);
        }

        .congrats-finale-signature {
          display: block;
          margin-top: 20px;
          color: var(--congrats-accent);
          font: italic 20px var(--serif);
        }

        .congrats-sunshine {
          --congrats-accent: #f7c66d;
          background:
            radial-gradient(ellipse at 50% 0%, #a97942 0%, transparent 50%),
            linear-gradient(155deg, #38271d, #63472e 55%, #2c241f);
        }

        .congrats-forest {
          --congrats-accent: #b6d19d;
          background:
            radial-gradient(ellipse at 50% 0%, #55765d 0%, transparent 50%),
            linear-gradient(155deg, #172a24, #304b39 55%, #182a25);
        }

        .congrats-midnight {
          --congrats-accent: #b4c0ff;
          background:
            radial-gradient(ellipse at 50% 20%, #373d78 0%, transparent 48%),
            linear-gradient(155deg, #101326, #202747 55%, #101323);
        }

        .congrats-rose {
          --congrats-accent: #f0b0c5;
          background:
            radial-gradient(ellipse at 50% 0%, #8e526d 0%, transparent 50%),
            linear-gradient(155deg, #2d1e2d, #563447 55%, #241c2a);
        }

        @keyframes congratsFloat {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 0;
          }
          15% {
            opacity: 0.65;
          }
          85% {
            opacity: 0.65;
          }
          100% {
            transform: translateY(-110vh) rotate(300deg);
            opacity: 0;
          }
        }

        @keyframes congratsMedal {
          0%,
          100% {
            transform: translateY(0) rotate(-3deg);
          }
          50% {
            transform: translateY(-9px) rotate(3deg);
          }
        }

        @keyframes congratsEnter {
          from {
            opacity: 0;
            transform: translateY(22px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 650px) {
          .congrats-header {
            font-size: 7px;
            letter-spacing: 1.5px;
          }

          .congrats-cover {
            min-height: 78svh;
          }

          .congrats-medal {
            width: 105px;
            height: 105px;
          }

          .congrats-photo-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }

          .congrats-photo img {
            height: 145px;
          }

          .congrats-wish-list {
            grid-template-columns: 1fr;
          }

          .congrats-wish-list > div {
            min-height: auto;
          }

          .congrats-letter {
            padding: 32px 24px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .congrats-site *,
          .congrats-site *::before,
          .congrats-site *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* APOLOGY EXPERIENCE                                                         */
/* -------------------------------------------------------------------------- */

function ApologyExperience({
  content,
  branded,
  opened,
  setOpened,
  revealed,
  setRevealed,
  personalPhotos,
}: ExperienceProps) {
  return (
    <div className={`apology-site apology-${content.theme}`}>
      <div className="apology-glow apology-glow-one" />
      <div className="apology-glow apology-glow-two" />

      <header className="apology-header">
        <span className="apology-brand">
          {branded ? (
            <>
              YELEBE <i>♥</i>
            </>
          ) : (
            "A PERSONAL MESSAGE"
          )}
        </span>
        <span>WORDS THAT MATTER</span>
      </header>

      {!opened ? (
        <section className="apology-cover">
          <div className="apology-particles" aria-hidden="true">
            {decorations.map((item, index) => (
              <span
                key={index}
                style={
                  {
                    left: item.left,
                    "--delay": item.delay,
                    "--size": item.size,
                  } as CSSProperties
                }
              >
                {item.symbol}
              </span>
            ))}
          </div>

          <div className="apology-envelope">
            <Mail size={42} strokeWidth={1.2} />
            <span className="apology-envelope-heart">♥</span>
          </div>

          <span className="apology-eyebrow">
            A LETTER I SHOULD HAVE WRITTEN
          </span>

          <h1>
            {content.to},
            <br />I owe you some words.
          </h1>

          <p className="apology-cover-message">
            {content.opening ||
              "Sometimes the most important words are the ones we find difficult to say."}
          </p>

          <button
            type="button"
            className="apology-open-button"
            onClick={() => setOpened(true)}
          >
            READ MY LETTER
            <Heart size={17} />
          </button>

          <small>A message from {content.from}</small>
        </section>
      ) : (
        <div className="apology-content">
          <section className="apology-intro">
            <span className="apology-eyebrow">A MOMENT OF HONESTY</span>

            <div className="apology-intro-icon">
              <Heart size={42} strokeWidth={1.2} />
            </div>

            <h1>
              Some words
              <br />
              deserve to be said.
            </h1>

            <p>
              This isn't about finding excuses. It's about being honest,
              recognizing what happened, and saying what I should have said.
            </p>

            <div className="apology-divider">✧　♡　✧</div>
          </section>

          <article className="apology-letter">
            <div className="apology-letter-top">
              <span>A LETTER FROM {content.from.toUpperCase()}</span>
              <Heart size={20} />
            </div>

            <div className="apology-letter-decoration">“</div>

            <h2>I'm truly sorry, {content.to}.</h2>

            <p className="apology-letter-message">
              {content.message ||
                "I know that words alone cannot undo what happened. I want you to know that I recognize my mistake, and I am genuinely sorry."}
            </p>

            <div className="apology-letter-signature">
              <span>With sincerity,</span>
              <strong>{content.from}</strong>
            </div>
          </article>

          <section className="apology-accountability">
            <div className="apology-accountability-icon">
              <Flower2 size={27} />
            </div>

            <span className="apology-eyebrow">WHAT I WANT YOU TO KNOW</span>

            <h2>I'm not here to make excuses.</h2>

            <p>
              I understand that my actions may have hurt you. Your feelings
              matter, and I don't expect everything to become okay just because
              I said I'm sorry.
            </p>

            <div className="apology-promises">
              <div>
                <span>01</span>
                <p>Take responsibility for my actions.</p>
              </div>
              <div>
                <span>02</span>
                <p>Listen and understand instead of defending myself.</p>
              </div>
              <div>
                <span>03</span>
                <p>Show through my actions that I mean these words.</p>
              </div>
            </div>
          </section>

          {personalPhotos.length > 0 ? (
            <section className="apology-memories">
              <span className="apology-eyebrow">THE MOMENTS I TREASURE</span>
              <h2>There is still so much worth remembering.</h2>

              <div className="apology-photo-grid">
                {personalPhotos.map((photo, index) => (
                  <figure
                    className={`apology-photo apology-photo-${index % 3}`}
                    key={photo.id}
                  >
                    <img
                      src={photo.url}
                      alt={photo.alt || photo.caption || "A special memory"}
                    />
                    {photo.caption && <figcaption>{photo.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </section>
          ) : (
            <section className="apology-memory-placeholder">
              <Stars size={28} />
              {branded ? (
                <>
                  <strong>YELEBE</strong>
                  <span>Make every moment mean more.</span>
                </>
              ) : (
                <>
                  <strong>A PLACE FOR MEMORIES</strong>
                  <span>Some moments will always matter.</span>
                </>
              )}
            </section>
          )}

          {content.reveal && (
            <section className="apology-surprise">
              <div className="apology-surprise-icon">✧</div>

              <span className="apology-eyebrow">ONE MORE THING</span>

              <h2>There is something else I want you to know.</h2>

              {revealed ? (
                <div className="apology-revealed-message">{content.reveal}</div>
              ) : (
                <button
                  type="button"
                  className="apology-reveal-button"
                  onClick={() => setRevealed(true)}
                >
                  Read my final words
                  <ArrowDown size={17} />
                </button>
              )}
            </section>
          )}

          {content.effects.musicUrl && (
            <div className="apology-audio">
              <Music2 size={18} />
              <audio controls loop src={content.effects.musicUrl}>
                Your browser does not support audio playback.
              </audio>
            </div>
          )}

          <section className="apology-finale">
            <div className="apology-finale-symbol">♡</div>

            <h2>
              {content.closing ||
                "I cannot change what happened, but I can choose to do better from here."}
            </h2>

            <p>
              {branded
                ? "A heartfelt message, made on Yelebe."
                : "With sincerity."}
            </p>

            <Heart size={19} />
          </section>
        </div>
      )}

      <style jsx>{`
        .apology-site {
          --apology-accent: #e9a8b8;
          position: relative;
          isolation: isolate;
          overflow: hidden;
          min-height: 100vh;
          padding: 0 22px;
          color: #fff8f5;
          background:
            radial-gradient(ellipse at 50% 0%, #89576b 0%, transparent 48%),
            linear-gradient(155deg, #251d2c, #48303e 55%, #211c2a);
        }

        .apology-glow {
          position: absolute;
          width: 300px;
          height: 300px;
          border-radius: 50%;
          filter: blur(100px);
          opacity: 0.16;
          pointer-events: none;
          z-index: -1;
        }

        .apology-glow-one {
          background: var(--apology-accent);
          top: 15%;
          left: -180px;
        }

        .apology-glow-two {
          background: #c8a4d9;
          top: 55%;
          right: -190px;
        }

        .apology-header {
          position: relative;
          z-index: 2;
          max-width: 1050px;
          margin: auto;
          padding: 26px 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          color: #ffffff9c;
          font-size: 9px;
          letter-spacing: 2.5px;
        }

        .apology-brand {
          color: #fff;
          font-weight: 800;
          letter-spacing: 3px;
        }

        .apology-brand i {
          color: var(--apology-accent);
          font-style: normal;
        }

        .apology-cover {
          position: relative;
          min-height: min(780px, calc(100svh - 80px));
          padding: 70px 12px 95px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
        }

        .apology-particles {
          position: absolute;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .apology-particles span {
          position: absolute;
          bottom: -40px;
          color: var(--apology-accent);
          opacity: 0;
          font-size: var(--size);
          animation: apologyFloat 14s linear infinite;
          animation-delay: var(--delay);
        }

        .apology-envelope {
          position: relative;
          width: 112px;
          height: 112px;
          display: grid;
          place-items: center;
          border: 1px solid #ffffff55;
          border-radius: 50%;
          color: var(--apology-accent);
          background: #ffffff0b;
          box-shadow:
            0 0 0 13px #ffffff08,
            0 0 65px #e9a8b833;
          margin-bottom: 38px;
          animation: apologyPulse 4s ease-in-out infinite;
        }

        .apology-envelope-heart {
          position: absolute;
          right: 13px;
          bottom: 13px;
          font-size: 19px;
        }

        .apology-eyebrow {
          color: var(--apology-accent);
          font-size: 9px;
          letter-spacing: 3.5px;
          text-transform: uppercase;
        }

        .apology-cover h1 {
          max-width: 800px;
          margin: 24px auto;
          color: #fff4f2;
          font: 500 clamp(43px, 8vw, 82px)/1.13 var(--serif);
          overflow-wrap: anywhere;
        }

        .apology-cover-message {
          max-width: 560px;
          color: #f1dce1;
          font: italic clamp(17px, 3vw, 21px)/1.8 var(--serif);
          white-space: pre-wrap;
        }

        .apology-open-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          margin-top: 38px;
          padding: 17px 29px;
          border: 1px solid #e9a8b899;
          border-radius: 999px;
          color: #fff;
          background: linear-gradient(120deg, #a95f79, #77465e);
          box-shadow: 0 12px 40px #160d254d;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 2px;
          cursor: pointer;
        }

        .apology-cover small {
          margin-top: 27px;
          color: #ffffff99;
          font: italic 13px var(--serif);
        }

        .apology-content {
          max-width: 900px;
          margin: 35px auto 100px;
          animation: apologyEnter 0.9s ease both;
        }

        .apology-intro {
          padding: 65px 10px 75px;
          text-align: center;
        }

        .apology-intro-icon {
          display: grid;
          place-items: center;
          width: 88px;
          height: 88px;
          margin: 30px auto;
          color: var(--apology-accent);
          border: 1px solid #ffffff40;
          border-radius: 50%;
          background: #ffffff0b;
        }

        .apology-intro h1 {
          margin: 22px auto;
          color: #fff4f2;
          font: 500 clamp(39px, 7vw, 67px)/1.15 var(--serif);
        }

        .apology-intro p {
          max-width: 620px;
          margin: auto;
          color: #f1dce1;
          font: italic 17px/1.9 var(--serif);
        }

        .apology-divider {
          margin-top: 32px;
          color: var(--apology-accent);
          letter-spacing: 8px;
        }

        .apology-letter {
          position: relative;
          max-width: 740px;
          margin: 0 auto;
          padding: clamp(30px, 7vw, 70px);
          overflow: hidden;
          border: 1px solid #edc4cd;
          border-radius: 5px 25px 5px 25px;
          color: #51404a;
          background: #fff9f4;
          box-shadow: 0 30px 85px #130c2245;
        }

        .apology-letter-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          color: #a36b83;
          font-size: 9px;
          letter-spacing: 2.5px;
        }

        .apology-letter-decoration {
          margin-top: 35px;
          height: 45px;
          color: #dca3b5;
          font: 90px/1 var(--serif);
        }

        .apology-letter h2 {
          margin: 12px 0 25px;
          color: #71475d;
          font: 500 clamp(29px, 5vw, 45px)/1.25 var(--serif);
        }

        .apology-letter-message {
          color: #51404a;
          font: 17px/2 var(--serif);
          white-space: pre-wrap;
        }

        .apology-letter-signature {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 7px;
          margin-top: 42px;
          color: #a36b83;
          font: italic 15px var(--serif);
        }

        .apology-letter-signature strong {
          font-size: 22px;
          font-weight: 500;
        }

        .apology-accountability {
          max-width: 730px;
          margin: 100px auto 70px;
          padding: 0 15px;
          text-align: center;
        }

        .apology-accountability-icon {
          display: grid;
          place-items: center;
          width: 62px;
          height: 62px;
          margin: 0 auto 25px;
          color: var(--apology-accent);
          border: 1px solid #ffffff40;
          border-radius: 50%;
        }

        .apology-accountability h2 {
          margin: 18px auto;
          color: #fff4f2;
          font: 500 clamp(31px, 5vw, 47px)/1.2 var(--serif);
        }

        .apology-accountability > p {
          max-width: 620px;
          margin: auto;
          color: #e9d4dc;
          font: italic 16px/1.9 var(--serif);
        }

        .apology-promises {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 13px;
          margin-top: 38px;
          text-align: left;
        }

        .apology-promises > div {
          min-height: 145px;
          padding: 23px 18px;
          border: 1px solid #ffffff26;
          border-radius: 5px;
          background: #ffffff09;
        }

        .apology-promises span {
          color: var(--apology-accent);
          font-size: 10px;
          letter-spacing: 2px;
        }

        .apology-promises p {
          margin-top: 16px;
          color: #f8e9ed;
          font: italic 15px/1.7 var(--serif);
        }

        .apology-memories {
          padding: 75px 0;
          text-align: center;
        }

        .apology-memories h2 {
          max-width: 650px;
          margin: 18px auto 35px;
          color: #fff4f2;
          font: 500 clamp(30px, 5vw, 44px)/1.2 var(--serif);
        }

        .apology-photo-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
        }

        .apology-photo {
          margin: 0;
          padding: 8px 8px 15px;
          background: #fff9f4;
          box-shadow: 0 15px 35px #130c2245;
          transform: rotate(-2deg);
          transition: transform 0.3s ease;
        }

        .apology-photo-1 {
          transform: rotate(2deg) translateY(14px);
        }

        .apology-photo-2 {
          transform: rotate(-1deg) translateY(5px);
        }

        .apology-photo:hover {
          transform: translateY(-8px) rotate(0);
        }

        .apology-photo img {
          display: block;
          width: 100%;
          height: 190px;
          object-fit: cover;
        }

        .apology-photo figcaption {
          padding-top: 12px;
          color: #725467;
          font: italic 12px var(--serif);
          overflow-wrap: anywhere;
        }

        .apology-memory-placeholder {
          max-width: 650px;
          min-height: 250px;
          margin: 70px auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 15px;
          border: 1px solid #ffffff35;
          border-radius: 8px;
          color: var(--apology-accent);
          background: #ffffff08;
        }

        .apology-memory-placeholder strong {
          color: #fff;
          font-size: 15px;
          letter-spacing: 4px;
        }

        .apology-memory-placeholder span {
          color: #f1dce1;
          font: italic 14px var(--serif);
        }

        .apology-surprise {
          max-width: 700px;
          margin: 80px auto;
          padding: 55px 20px;
          text-align: center;
          border-top: 1px solid #ffffff28;
          border-bottom: 1px solid #ffffff28;
        }

        .apology-surprise-icon {
          margin-bottom: 20px;
          color: var(--apology-accent);
          font-size: 38px;
        }

        .apology-surprise h2 {
          margin: 18px auto 25px;
          color: #fff4f2;
          font: 500 clamp(30px, 5vw, 43px)/1.25 var(--serif);
        }

        .apology-reveal-button {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          padding: 15px 23px;
          color: white;
          background: #ffffff12;
          border: 1px solid #ffffff65;
          border-radius: 999px;
          cursor: pointer;
        }

        .apology-revealed-message {
          padding: 30px;
          border-radius: 5px;
          color: #5a4052;
          background: #fff8f2;
          font: italic 18px/1.9 var(--serif);
          white-space: pre-wrap;
          animation: apologyEnter 0.6s ease both;
        }

        .apology-audio {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 12px;
          margin: 40px auto;
          color: var(--apology-accent);
        }

        .apology-audio audio {
          width: min(300px, 75vw);
          height: 34px;
        }

        .apology-finale {
          max-width: 730px;
          margin: 80px auto 30px;
          padding: 60px 12px 25px;
          border-top: 1px solid #ffffff28;
          text-align: center;
        }

        .apology-finale-symbol {
          color: var(--apology-accent);
          font-size: 48px;
        }

        .apology-finale h2 {
          margin: 22px auto;
          color: #fff4f2;
          font: 500 clamp(30px, 5vw, 46px)/1.3 var(--serif);
        }

        .apology-finale p {
          margin: 20px auto;
          color: #e9cbd5;
          font: italic 15px var(--serif);
        }

        .apology-finale > svg {
          color: var(--apology-accent);
        }

        .apology-sunshine {
          --apology-accent: #f7c66d;
          background:
            radial-gradient(ellipse at 50% 0%, #936b43 0%, transparent 50%),
            linear-gradient(155deg, #35271f, #62452e 55%, #2c241f);
        }

        .apology-forest {
          --apology-accent: #b6d19d;
          background:
            radial-gradient(ellipse at 50% 0%, #55765d 0%, transparent 50%),
            linear-gradient(155deg, #172a24, #304b39 55%, #182a25);
        }

        .apology-midnight {
          --apology-accent: #b4c0ff;
          background:
            radial-gradient(ellipse at 50% 20%, #373d78 0%, transparent 48%),
            linear-gradient(155deg, #101326, #202747 55%, #101323);
        }

        @keyframes apologyFloat {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 0;
          }
          15% {
            opacity: 0.6;
          }
          85% {
            opacity: 0.6;
          }
          100% {
            transform: translateY(-110vh) rotate(250deg);
            opacity: 0;
          }
        }

        @keyframes apologyPulse {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.06);
          }
        }

        @keyframes apologyEnter {
          from {
            opacity: 0;
            transform: translateY(22px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 650px) {
          .apology-header {
            font-size: 7px;
            letter-spacing: 1.5px;
          }

          .apology-promises {
            grid-template-columns: 1fr;
          }

          .apology-promises > div {
            min-height: auto;
          }

          .apology-photo-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }

          .apology-photo img {
            height: 140px;
          }

          .apology-cover {
            min-height: 78svh;
          }

          .apology-letter {
            padding: 32px 24px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .apology-site *,
          .apology-site *::before,
          .apology-site *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* BIRTHDAY EXPERIENCE                                                        */
/* -------------------------------------------------------------------------- */

function BirthdayExperience({
  content,
  branded,
  opened,
  setOpened,
  revealed,
  setRevealed,
  personalPhotos,
}: ExperienceProps) {
  const theme = themeContent[content.theme];

  return (
    <div className={`birthday-site birthday-${content.theme}`}>
      <header className="birthday-header">
        <span className="birthday-brand">
          {branded ? (
            <>
              YELEBE <span>♥</span>
            </>
          ) : (
            "A PERSONAL MOMENT"
          )}
        </span>
        <span>A LITTLE WORLD MADE FOR YOU</span>
      </header>

      {!opened ? (
        <section className="birthday-cover">
          <div className="birthday-particles" aria-hidden="true">
            {decorations.map((item, index) => (
              <span
                key={index}
                className="birthday-particle"
                style={
                  {
                    left: item.left,
                    "--delay": item.delay,
                    "--size": item.size,
                  } as CSSProperties
                }
              >
                {item.symbol}
              </span>
            ))}
          </div>

          <div className="birthday-emblem">
            <Heart />
          </div>

          <span className="birthday-eyebrow">{theme.birthdayEyebrow}</span>

          <h1>{content.to}</h1>

          <p className="birthday-cover-description">{content.opening}</p>

          <button
            className="birthday-open-button"
            type="button"
            onClick={() => setOpened(true)}
          >
            {theme.coverButton}
            <Sparkles size={17} />
          </button>

          <small className="birthday-cover-small">
            Created with care by {content.from}
          </small>
        </section>
      ) : (
        <div className="birthday-content">
          <section className="birthday-introduction">
            <span className="birthday-eyebrow">{theme.birthdayEyebrow}</span>

            <h1>
              Happy Birthday,
              <br />
              {content.to}
            </h1>

            <p>{content.opening}</p>

            <div className="birthday-divider">✧　♡　✧　✿　✧</div>
          </section>

          <article className="birthday-letter">
            <p className="birthday-letter-label">
              A PERSONAL MESSAGE FROM {content.from}
            </p>

            <h2>{theme.letterTitle}</h2>

            <p className="birthday-letter-message">{content.message}</p>

            <div className="birthday-letter-signature">
              With love, {content.from}
            </div>
          </article>

          <section className="birthday-gallery">
            <span className="birthday-section-label">{theme.galleryLabel}</span>

            <h2>{theme.galleryTitle}</h2>

            <p className="birthday-gallery-intro">
              Every special moment deserves a place in our hearts.
            </p>

            {personalPhotos.length > 0 ? (
              <div
                className="birthday-orbit"
                aria-label="A circulating gallery of personal photos"
              >
                <div className="birthday-orbit-ring" />

                <div className="birthday-orbit-center">
                  <Heart />
                </div>

                <div className="birthday-orbit-track">
                  {personalPhotos.map((photo, index) => (
                    <div
                      className="birthday-orbit-photo"
                      key={photo.id}
                      style={
                        {
                          "--photo-index": index,
                          "--photo-count": personalPhotos.length,
                        } as CSSProperties
                      }
                    >
                      <figure className="birthday-photo-frame">
                        <img
                          src={photo.url}
                          alt={photo.alt || photo.caption || "A special memory"}
                        />
                        {photo.caption && (
                          <figcaption>{photo.caption}</figcaption>
                        )}
                      </figure>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="birthday-placeholder">
                <div className="birthday-placeholder-icon">
                  <Heart />
                </div>

                {branded ? (
                  <>
                    <strong>YELEBE</strong>
                    <span>Make every moment mean more.</span>
                  </>
                ) : (
                  <>
                    <strong>MEMORIES</strong>
                    <span>A special place for beautiful moments.</span>
                  </>
                )}
              </div>
            )}
          </section>

          {content.reveal && (
            <section className="birthday-surprise">
              <div className="birthday-surprise-icon">✧</div>

              <span className="birthday-section-label">
                ONE MORE LITTLE SURPRISE
              </span>

              <h2>{theme.surpriseTitle}</h2>

              {revealed ? (
                <div className="birthday-surprise-message">
                  {content.reveal}
                </div>
              ) : (
                <button
                  type="button"
                  className="birthday-reveal-button"
                  onClick={() => setRevealed(true)}
                >
                  Reveal your surprise
                  <ArrowDown size={17} />
                </button>
              )}
            </section>
          )}

          {content.effects.musicUrl && (
            <div className="birthday-audio">
              <Music2 size={17} />
              <audio controls loop src={content.effects.musicUrl}>
                Your browser does not support audio playback.
              </audio>
            </div>
          )}

          <section className="birthday-finale">
            <div className="birthday-finale-icon">✦</div>

            <h2>
              {content.closing ||
                "May your next chapter be filled with beautiful moments."}
            </h2>

            <p>{branded ? "Made with love, on Yelebe." : "Made with love."}</p>

            <Heart size={19} />
          </section>
        </div>
      )}

      <style jsx>{`
        .birthday-site {
          --theme-accent: #ffb9ce;
          position: relative;
          isolation: isolate;
          overflow: hidden;
          min-height: 100vh;
          padding: 0 22px;
          background:
            radial-gradient(ellipse at 50% 0%, #8d526f 0%, transparent 52%),
            linear-gradient(155deg, #281d36 0%, #513047 52%, #241e35 100%);
          color: #fff7f3;
        }

        .birthday-header {
          position: relative;
          z-index: 2;
          max-width: 1050px;
          margin: auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          padding: 26px 0;
          color: #ffffffa8;
          font-size: 9px;
          letter-spacing: 2.5px;
        }

        .birthday-brand {
          font-weight: 800;
          color: #fff;
          letter-spacing: 3px;
        }

        .birthday-brand span {
          color: var(--theme-accent);
        }

        .birthday-cover {
          position: relative;
          min-height: min(780px, calc(100svh - 80px));
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          padding: 65px 12px 90px;
        }

        .birthday-particles {
          position: absolute;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .birthday-particle {
          position: absolute;
          bottom: -50px;
          color: var(--theme-accent);
          opacity: 0.65;
          animation: birthdayFloat 13s linear infinite;
          animation-delay: var(--delay);
          font-size: var(--size);
        }

        .birthday-emblem {
          width: 108px;
          height: 108px;
          display: grid;
          place-items: center;
          border: 1px solid #ffffff55;
          border-radius: 50%;
          background: #ffffff0b;
          box-shadow:
            0 0 0 13px #ffffff08,
            0 0 65px color-mix(in srgb, var(--theme-accent), transparent 65%);
          margin-bottom: 38px;
          animation: birthdayPulse 4s ease-in-out infinite;
        }

        .birthday-emblem svg {
          color: var(--theme-accent);
          width: 43px;
          height: 43px;
        }

        .birthday-eyebrow {
          color: var(--theme-accent);
          font-size: 10px;
          letter-spacing: 4px;
          text-transform: uppercase;
        }

        .birthday-cover h1 {
          max-width: 900px;
          margin: 22px auto;
          font-family: var(--serif);
          font-weight: 500;
          font-size: clamp(54px, 11vw, 112px);
          line-height: 1.04;
          overflow-wrap: anywhere;
          color: #fff4f3;
        }

        .birthday-cover-description {
          max-width: 560px;
          color: #f6dce5;
          font: italic clamp(17px, 3vw, 22px)/1.7 var(--serif);
          white-space: pre-wrap;
        }

        .birthday-open-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 15px;
          margin-top: 42px;
          padding: 17px 28px;
          border: 1px solid color-mix(in srgb, var(--theme-accent), white 35%);
          border-radius: 999px;
          color: white;
          background: linear-gradient(120deg, #c87594, #8e557c);
          box-shadow: 0 12px 45px #160d254d;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 2px;
          cursor: pointer;
        }

        .birthday-cover-small {
          margin-top: 28px;
          color: #ffffffa0;
          font: italic 13px var(--serif);
        }

        .birthday-content {
          position: relative;
          max-width: 1000px;
          margin: 45px auto 95px;
          animation: birthdayEnter 1s ease both;
        }

        .birthday-introduction {
          text-align: center;
          padding: 50px 10px 75px;
        }

        .birthday-introduction h1 {
          font: 500 clamp(42px, 8vw, 76px)/1.12 var(--serif);
          color: #fff4f4;
          margin: 20px auto;
          max-width: 850px;
          overflow-wrap: anywhere;
        }

        .birthday-introduction p {
          color: #f4d4df;
          font: italic 19px/1.8 var(--serif);
          white-space: pre-wrap;
        }

        .birthday-divider {
          color: var(--theme-accent);
          letter-spacing: 9px;
          margin-top: 30px;
        }

        .birthday-letter {
          position: relative;
          max-width: 720px;
          margin: 0 auto;
          padding: clamp(30px, 7vw, 70px);
          color: #493346;
          background: #fff9f3;
          box-shadow: 0 30px 90px #160c2c45;
          border-radius: 3px;
        }

        .birthday-letter::before {
          content: "✿";
          position: absolute;
          right: 24px;
          top: 15px;
          color: var(--theme-accent);
          font-size: 34px;
          opacity: 0.7;
        }

        .birthday-letter-label {
          color: #a36b83;
          font-size: 9px;
          letter-spacing: 3px;
          text-transform: uppercase;
        }

        .birthday-letter h2 {
          margin: 22px 0;
          font: 500 clamp(29px, 5vw, 43px)/1.25 var(--serif);
          color: #69465c;
        }

        .birthday-letter-message {
          font: 17px/2 var(--serif);
          white-space: pre-wrap;
          color: #51404d;
        }

        .birthday-letter-signature {
          margin-top: 38px;
          text-align: right;
          color: #a36b83;
          font: italic 17px var(--serif);
        }

        .birthday-gallery {
          padding: 95px 0 50px;
          text-align: center;
        }

        .birthday-section-label {
          color: var(--theme-accent);
          font-size: 9px;
          letter-spacing: 3px;
          text-transform: uppercase;
        }

        .birthday-gallery h2,
        .birthday-surprise h2 {
          margin: 14px auto 18px;
          font: 500 clamp(34px, 6vw, 52px)/1.2 var(--serif);
          color: #fff3f2;
        }

        .birthday-gallery-intro {
          color: #eacbd9;
          font: italic 16px/1.8 var(--serif);
        }

        .birthday-orbit {
          position: relative;
          width: min(100%, 680px);
          height: 450px;
          margin: 30px auto 0;
          display: grid;
          place-items: center;
        }

        .birthday-orbit-ring {
          position: absolute;
          width: 250px;
          height: 250px;
          border: 1px dashed #ffffff45;
          border-radius: 50%;
          box-shadow: 0 0 70px #f1b5d01b;
        }

        .birthday-orbit-center {
          position: absolute;
          width: 120px;
          height: 120px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          color: var(--theme-accent);
          background: #ffffff0c;
          border: 1px solid #ffffff35;
          box-shadow: 0 0 55px #f4b7d02b;
          font-size: 38px;
        }

        .birthday-orbit-track {
          position: absolute;
          inset: 0;
          animation: birthdayOrbit 34s linear infinite;
        }

        .birthday-orbit-photo {
          position: absolute;
          top: 50%;
          left: 50%;
          width: clamp(105px, 19vw, 155px);
          margin: -90px 0 0 -65px;
          transform: rotate(
              calc(var(--photo-index) * 1turn / var(--photo-count))
            )
            translateY(-175px);
        }

        .birthday-photo-frame {
          padding: 7px 7px 23px;
          border-radius: 3px;
          background: #fffaf5;
          box-shadow: 0 12px 35px #160c2c55;
          animation: birthdayCounterOrbit 34s linear infinite;
        }

        .birthday-photo-frame img {
          display: block;
          width: 100%;
          height: 135px;
          object-fit: cover;
        }

        .birthday-photo-frame figcaption {
          color: #725467;
          padding-top: 8px;
          font: italic 10px var(--serif);
          overflow-wrap: anywhere;
        }

        .birthday-placeholder {
          position: relative;
          max-width: 650px;
          min-height: 330px;
          margin: 35px auto 0;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          overflow: hidden;
          border: 1px solid #ffffff38;
          border-radius: 8px;
          background:
            radial-gradient(circle at 50% 45%, #b46d8c75, transparent 45%),
            linear-gradient(140deg, #573b59, #30283f);
          box-shadow: 0 25px 70px #160c2c4d;
        }

        .birthday-placeholder::before,
        .birthday-placeholder::after {
          content: "✦";
          position: absolute;
          color: var(--theme-accent);
          opacity: 0.35;
          font-size: 90px;
        }

        .birthday-placeholder::before {
          left: 8%;
          top: 8%;
        }

        .birthday-placeholder::after {
          right: 8%;
          bottom: 8%;
        }

        .birthday-placeholder-icon {
          display: grid;
          place-items: center;
          width: 76px;
          height: 76px;
          border: 1px solid #ffffff65;
          border-radius: 50%;
          color: var(--theme-accent);
          font-size: 32px;
          margin-bottom: 20px;
        }

        .birthday-placeholder strong {
          color: #fff;
          font-size: 18px;
          letter-spacing: 5px;
        }

        .birthday-placeholder span {
          margin-top: 12px;
          color: #f3d3df;
          font: italic 14px var(--serif);
          letter-spacing: 1px;
        }

        .birthday-surprise {
          max-width: 720px;
          margin: 95px auto;
          padding: 45px 20px;
          text-align: center;
          border-top: 1px solid #ffffff28;
          border-bottom: 1px solid #ffffff28;
        }

        .birthday-surprise-icon {
          color: var(--theme-accent);
          font-size: 42px;
        }

        .birthday-surprise-message {
          margin-top: 25px;
          padding: 30px;
          background: #fff8f2;
          color: #5a4052;
          font: italic 19px/1.8 var(--serif);
          white-space: pre-wrap;
          animation: birthdayEnter 0.6s ease both;
        }

        .birthday-reveal-button {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          margin-top: 22px;
          padding: 15px 23px;
          color: white;
          background: #ffffff12;
          border: 1px solid #ffffff70;
          border-radius: 999px;
          cursor: pointer;
        }

        .birthday-finale {
          text-align: center;
          padding: 65px 12px 25px;
        }

        .birthday-finale-icon {
          color: var(--theme-accent);
          font-size: 35px;
        }

        .birthday-finale h2 {
          max-width: 700px;
          margin: 22px auto;
          color: #fff4f3;
          font: 500 clamp(34px, 6vw, 54px)/1.25 var(--serif);
        }

        .birthday-finale p {
          color: #f1cedb;
          font: italic 15px var(--serif);
          white-space: pre-wrap;
        }

        .birthday-audio {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin: 45px auto 0;
          color: var(--theme-accent);
        }

        .birthday-audio audio {
          width: min(300px, 75vw);
          height: 34px;
        }

        .birthday-rose {
          --theme-accent: #ffb9ce;
          background:
            radial-gradient(ellipse at 50% 0%, #a65c7e 0%, transparent 55%),
            linear-gradient(155deg, #351b30, #67344f 55%, #291b30);
        }

        .birthday-sunshine {
          --theme-accent: #f7c66d;
          background:
            radial-gradient(ellipse at 50% 0%, #b77b38 0%, transparent 55%),
            linear-gradient(145deg, #44301e, #79502d 55%, #30251f);
        }

        .birthday-forest {
          --theme-accent: #b6d19d;
          background:
            radial-gradient(ellipse at 50% 0%, #537a5b 0%, transparent 55%),
            linear-gradient(145deg, #172b25, #314d3b 55%, #182b25);
        }

        .birthday-midnight {
          --theme-accent: #b4c0ff;
          background:
            radial-gradient(ellipse at 50% 20%, #373d78 0%, transparent 48%),
            linear-gradient(155deg, #101326, #202747 55%, #101323);
        }

        @keyframes birthdayFloat {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 0;
          }
          12% {
            opacity: 0.65;
          }
          88% {
            opacity: 0.65;
          }
          100% {
            transform: translateY(-110vh) rotate(280deg);
            opacity: 0;
          }
        }

        @keyframes birthdayPulse {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.07);
          }
        }

        @keyframes birthdayEnter {
          from {
            opacity: 0;
            transform: translateY(25px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes birthdayOrbit {
          to {
            transform: rotate(1turn);
          }
        }

        @keyframes birthdayCounterOrbit {
          to {
            transform: rotate(-1turn);
          }
        }

        @media (max-width: 600px) {
          .birthday-header {
            font-size: 7px;
            letter-spacing: 1.5px;
          }

          .birthday-cover {
            min-height: 78svh;
          }

          .birthday-orbit {
            height: 370px;
          }

          .birthday-orbit-ring {
            width: 190px;
            height: 190px;
          }

          .birthday-orbit-center {
            width: 90px;
            height: 90px;
            font-size: 29px;
          }

          .birthday-orbit-photo {
            margin: -75px 0 0 -52px;
            transform: rotate(
                calc(var(--photo-index) * 1turn / var(--photo-count))
              )
              translateY(-130px);
          }

          .birthday-photo-frame img {
            height: 105px;
          }

          .birthday-placeholder {
            min-height: 260px;
          }

          .birthday-letter {
            padding: 32px 24px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .birthday-site *,
          .birthday-site *::before,
          .birthday-site *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* LOVE EXPERIENCE                                                            */
/* -------------------------------------------------------------------------- */

function LoveExperience({
  content,
  branded,
  opened,
  setOpened,
  revealed,
  setRevealed,
  personalPhotos,
}: ExperienceProps) {
  return (
    <div className={`love-site love-${content.theme}`}>
      <div className="love-noise" aria-hidden="true" />
      <header className="love-header">
        <span>
          {branded ? (
            <>
              YELEBE <i>♥</i>
            </>
          ) : (
            "A LETTER FROM THE HEART"
          )}
        </span>
        <span>MADE FOR {content.to.toUpperCase()}</span>
      </header>

      {!opened ? (
        <section className="love-cover">
          <div className="love-orbit love-orbit-one" />
          <div className="love-orbit love-orbit-two" />
          <div className="love-cover-heart">
            <Heart size={54} strokeWidth={1} />
          </div>
          <span className="love-kicker">
            THERE IS SOMETHING I WANT YOU TO KNOW
          </span>
          <h1>
            In a world full of people,
            <br />
            <em>there is you.</em>
          </h1>
          <p className="love-opening-message">{content.opening}</p>
          <button
            type="button"
            className="love-open"
            onClick={() => setOpened(true)}
          >
            Open this little world <Heart size={16} />
          </button>
          <small>With all my heart · {content.from}</small>
        </section>
      ) : (
        <main className="love-story">
          <section className="love-intro">
            <span className="love-kicker">A FEELING, GIVEN ITS OWN PLACE</span>
            <h1>
              {content.to},<br />
              <em>this is for you.</em>
            </h1>
            <p className="love-opening-message">{content.opening}</p>
            <div className="love-flourish">♡　✦　♡</div>
          </section>

          <article className="love-letter">
            <span>WORDS I KEEP IN MY HEART</span>
            <h2>Dear {content.to},</h2>
            <p>{content.message}</p>
            <div className="love-signature">Always, {content.from}</div>
          </article>

          {personalPhotos.length > 0 ? (
            <section className="love-memories">
              <span className="love-kicker">OUR LITTLE UNIVERSE</span>
              <h2>Every memory has a place here.</h2>
              <div className="love-photo-grid">
                {personalPhotos.map((photo, index) => (
                  <figure
                    key={photo.id}
                    className={`love-photo love-photo-${index % 3}`}
                  >
                    <img
                      src={photo.url}
                      alt={photo.alt || photo.caption || "A cherished memory"}
                    />
                    {photo.caption && <figcaption>{photo.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </section>
          ) : (
            <section className="love-memory-placeholder">
              <div className="love-placeholder-heart">♡</div>
              <strong>
                {branded ? "YELEBE" : "A SPACE FOR YOUR MEMORIES"}
              </strong>
              <p>
                {branded
                  ? "Make every moment mean more."
                  : "Some memories stay beautiful forever."}
              </p>
            </section>
          )}

          {content.reveal && (
            <section className="love-reveal">
              <span className="love-kicker">ONE MORE THING</span>
              <h2>There is a little more in my heart.</h2>
              {revealed ? (
                <p className="love-revealed-message">{content.reveal}</p>
              ) : (
                <button type="button" onClick={() => setRevealed(true)}>
                  Open the hidden note <Sparkles size={16} />
                </button>
              )}
            </section>
          )}

          {content.effects.musicUrl && (
            <div className="love-audio">
              <Music2 size={18} />
              <audio controls loop src={content.effects.musicUrl}>
                Your browser does not support audio playback.
              </audio>
            </div>
          )}

          <footer className="love-finale">
            <div>♡</div>
            <h2>
              {content.closing ||
                "If I could give this feeling a shape, it would look like this little world made for you."}
            </h2>
            <p>{content.from}</p>
            {branded && <small>MADE WITH LOVE ON YELEBE</small>}
          </footer>
        </main>
      )}

      <style jsx>{`
        .love-site {
          --love-accent: #f0a9c4;
          position: relative;
          isolation: isolate;
          overflow: hidden;
          min-height: 100vh;
          padding: 0 22px;
          color: #fff5f7;
          background:
            radial-gradient(ellipse at 50% 0%, #71394f 0%, transparent 48%),
            linear-gradient(155deg, #170f19, #38202f 55%, #160f1a);
        }
        .love-noise {
          position: absolute;
          inset: 0;
          z-index: -1;
          pointer-events: none;
          opacity: 0.12;
          background-image: radial-gradient(#fff 0.55px, transparent 0.55px);
          background-size: 7px 7px;
        }
        .love-header {
          max-width: 1100px;
          margin: auto;
          min-height: 72px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          color: #ffffffa8;
          font-size: 9px;
          letter-spacing: 2.5px;
        }
        .love-header span:first-child {
          font-weight: 800;
          color: #fff;
          letter-spacing: 3px;
        }
        .love-header i {
          color: var(--love-accent);
          font-style: normal;
        }
        .love-cover {
          position: relative;
          display: flex;
          min-height: calc(100svh - 72px);
          max-width: 900px;
          margin: auto;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 70px 20px;
          overflow: hidden;
        }
        .love-orbit {
          position: absolute;
          width: min(68vw, 560px);
          aspect-ratio: 1;
          border: 1px solid #f0a9c42b;
          border-radius: 50%;
          pointer-events: none;
        }
        .love-orbit-one {
          animation: love-spin 38s linear infinite;
        }
        .love-orbit-two {
          width: min(52vw, 420px);
          border-style: dashed;
          animation: love-spin 55s linear infinite reverse;
        }
        .love-cover-heart {
          display: grid;
          place-items: center;
          width: 112px;
          height: 112px;
          margin-bottom: 34px;
          border: 1px solid #f0a9c477;
          border-radius: 50%;
          color: var(--love-accent);
          box-shadow: 0 0 70px #f0a9c426;
          animation: love-pulse 3.5s ease-in-out infinite;
        }
        .love-kicker {
          font-size: 9px;
          letter-spacing: 3px;
          color: var(--love-accent);
          font-weight: 700;
        }
        .love-cover h1,
        .love-intro h1 {
          font-family: Georgia, serif;
          font-weight: 400;
          font-size: clamp(42px, 7vw, 78px);
          line-height: 1.12;
          letter-spacing: -2px;
          margin: 22px 0;
        }
        .love-cover h1 em,
        .love-intro h1 em {
          color: var(--love-accent);
          font-weight: 400;
        }
        .love-cover > p {
          max-width: 480px;
          color: #ffffffa8;
          line-height: 1.9;
          font-size: 14px;
        }
        .love-open,
        .love-reveal button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 28px;
          padding: 15px 25px;
          border: 1px solid #f0a9c488;
          border-radius: 40px;
          color: #fff;
          background: #f0a9c41c;
          font: inherit;
          font-size: 11px;
          letter-spacing: 1px;
          cursor: pointer;
          transition:
            background 0.25s,
            transform 0.25s;
        }
        .love-open:hover,
        .love-reveal button:hover {
          background: #f0a9c43b;
          transform: translateY(-3px);
        }
        .love-cover small {
          margin-top: 35px;
          color: #ffffff70;
          font-size: 10px;
          letter-spacing: 1px;
        }
        .love-story {
          max-width: 1000px;
          margin: auto;
          padding: 75px 0 30px;
        }
        .love-intro {
          text-align: center;
          padding: 45px 12px 80px;
        }
        .love-intro h1 {
          font-size: clamp(44px, 7vw, 76px);
        }
        .love-flourish {
          color: var(--love-accent);
          letter-spacing: 8px;
          font-size: 22px;
        }
        .love-letter {
          max-width: 760px;
          margin: 0 auto 95px;
          padding: clamp(30px, 6vw, 68px);
          background: linear-gradient(145deg, #fffaf8, #f4e7e8);
          color: #49313b;
          border-radius: 3px 34px 3px 34px;
          box-shadow: 0 35px 100px #0005;
          position: relative;
        }
        .love-letter:before {
          content: "";
          position: absolute;
          inset: 12px;
          border: 1px solid #d6a5b8;
          pointer-events: none;
        }
        .love-letter > span {
          font-size: 9px;
          letter-spacing: 2.5px;
          color: #a76a83;
          font-weight: 700;
        }
        .love-letter h2 {
          font:
            italic 32px Georgia,
            serif;
          margin: 28px 0;
        }
        .love-letter p {
          white-space: pre-wrap;
          font:
            17px/2 Georgia,
            serif;
          color: #5c4650;
        }
        .love-signature {
          text-align: right;
          margin-top: 45px;
          font:
            italic 22px Georgia,
            serif;
          color: #a45e7b;
        }
        .love-memories {
          text-align: center;
          margin: 0 auto 90px;
        }
        .love-memories h2 {
          font:
            36px Georgia,
            serif;
          margin: 18px 0 35px;
        }
        .love-photo-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
        }
        .love-photo {
          margin: 0;
          padding: 10px 10px 18px;
          background: #fff8f5;
          transform: rotate(-2deg);
          box-shadow: 0 18px 45px #0004;
        }
        .love-photo-1 {
          transform: rotate(2deg) translateY(18px);
        }
        .love-photo-2 {
          transform: rotate(-1deg);
        }
        .love-photo img {
          width: 100%;
          height: 290px;
          object-fit: cover;
        }
        .love-photo figcaption {
          padding: 13px 5px 0;
          color: #654653;
          font:
            italic 13px Georgia,
            serif;
        }
        .love-memory-placeholder {
          max-width: 650px;
          margin: 0 auto 90px;
          padding: 55px 20px;
          text-align: center;
          border: 1px solid #f0a9c455;
          background: #ffffff08;
        }
        .love-placeholder-heart {
          font:
            70px Georgia,
            serif;
          color: var(--love-accent);
        }
        .love-memory-placeholder strong {
          display: block;
          letter-spacing: 4px;
          font-size: 12px;
        }
        .love-memory-placeholder p {
          color: #ffffff8c;
          font-size: 12px;
        }
        .love-reveal {
          text-align: center;
          padding: 65px 20px;
          margin-bottom: 55px;
          border-top: 1px solid #ffffff20;
          border-bottom: 1px solid #ffffff20;
        }
        .love-reveal h2 {
          font:
            clamp(25px, 4vw, 38px) Georgia,
            serif;
          margin: 18px 0;
        }
        .love-revealed-message {
          max-width: 650px;
          margin: 30px auto 0;
          padding: 28px;
          color: #50313e;
          background: #fff3f6;
          border-radius: 20px;
          font:
            17px/1.8 Georgia,
            serif;
          white-space: pre-wrap;
        }
        .love-audio {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin: 40px auto;
        }
        .love-audio audio {
          max-width: 280px;
          width: 100%;
          height: 38px;
        }
        .love-finale {
          text-align: center;
          padding: 65px 10px 75px;
        }
        .love-finale > div {
          font-size: 42px;
          color: var(--love-accent);
        }
        .love-finale h2 {
          max-width: 700px;
          margin: 25px auto;
          font:
            clamp(25px, 4vw, 40px)/1.35 Georgia,
            serif;
        }
        .love-finale p {
          color: var(--love-accent);
          font:
            italic 20px Georgia,
            serif;
        }
        .love-finale small {
          display: block;
          margin-top: 35px;
          color: #ffffff70;
          font-size: 8px;
          letter-spacing: 3px;
        }
        .love-sunshine {
          --love-accent: #f5ce83;
        }
        .love-forest {
          --love-accent: #b8d3aa;
        }
        .love-midnight {
          --love-accent: #b8c2ff;
        }
        @keyframes love-spin {
          to {
            transform: rotate(1turn);
          }
        }
        @keyframes love-pulse {
          0%,
          100% {
            transform: scale(1);
            box-shadow: 0 0 45px #f0a9c426;
          }
          50% {
            transform: scale(1.06);
            box-shadow: 0 0 85px #f0a9c44d;
          }
        }
        @media (max-width: 650px) {
          .love-header {
            font-size: 7px;
            letter-spacing: 1px;
          }
          .love-cover {
            min-height: 80svh;
          }
          .love-photo-grid {
            grid-template-columns: 1fr 1fr;
          }
          .love-photo img {
            height: 190px;
          }
          .love-photo:last-child:nth-child(odd) {
            grid-column: 1/-1;
            width: 70%;
            justify-self: center;
          }
          .love-letter p {
            font-size: 15px;
          }
          .love-orbit {
            width: 95vw;
          }
          .love-orbit-two {
            width: 75vw;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .love-site * {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* PROPOSAL EXPERIENCE                                                        */
/* -------------------------------------------------------------------------- */

function ProposalExperience({
  content,
  branded,
  opened,
  setOpened,
  revealed,
  setRevealed,
  personalPhotos,
}: ExperienceProps) {
  return (
    <div className={`proposal-site proposal-${content.theme}`}>
      <header className="proposal-header">
        <span>
          {branded ? (
            <>
              YELEBE <i>♥</i>
            </>
          ) : (
            "A QUESTION FROM THE HEART"
          )}
        </span>
        <span>A MOMENT TO REMEMBER</span>
      </header>

      {!opened ? (
        <section className="proposal-cover">
          <div className="proposal-ring proposal-ring-one" />
          <div className="proposal-ring proposal-ring-two" />
          <div className="proposal-box">
            <span>♡</span>
          </div>
          <span className="proposal-kicker">
            I HAVE BEEN WAITING TO ASK YOU SOMETHING
          </span>
          <h1>
            {content.to},<br />
            <em>this moment is ours.</em>
          </h1>
          <p className="proposal-opening-message">{content.opening}</p>
          <button
            type="button"
            className="proposal-open"
            onClick={() => setOpened(true)}
          >
            There is something for you <Sparkles size={16} />
          </button>
          <small>Prepared with love by {content.from}</small>
        </section>
      ) : (
        <main className="proposal-story">
          <section className="proposal-chapter">
            <span className="proposal-kicker">BEFORE I ASK</span>
            <h1>
              Every great story
              <br />
              begins with <em>a moment.</em>
            </h1>
            <p>{content.opening}</p>
            <div className="proposal-line">✦　♡　✦</div>
          </section>

          <article className="proposal-letter">
            <span>A FEW WORDS FIRST</span>
            <h2>Dear {content.to},</h2>
            <p>{content.message}</p>
            <div className="proposal-signature">{content.from}</div>
          </article>

          {personalPhotos.length > 0 ? (
            <section className="proposal-memories">
              <span className="proposal-kicker">
                THE MOMENTS THAT BROUGHT US HERE
              </span>
              <div className="proposal-photo-row">
                {personalPhotos.map((photo) => (
                  <figure key={photo.id}>
                    <img
                      src={photo.url}
                      alt={photo.alt || photo.caption || "A special memory"}
                    />
                    {photo.caption && <figcaption>{photo.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </section>
          ) : (
            <section className="proposal-memory-placeholder">
              <span>♡</span>
              <strong>{branded ? "YELEBE" : "OUR STORY"}</strong>
              <p>
                {branded
                  ? "Make every moment mean more."
                  : "A beautiful story, still unfolding."}
              </p>
            </section>
          )}

          <section className="proposal-question">
            <div className="proposal-question-mark">?</div>
            <span className="proposal-kicker">
              THE MOMENT I HAVE BEEN SAVING
            </span>
            {revealed ? (
              <>
                <h2>
                  {content.reveal || "Will you make this next chapter with me?"}
                </h2>
                <p className="proposal-question-note">
                  Whatever this moment means to you, I hope you feel how much
                  care went into it.
                </p>
              </>
            ) : (
              <>
                <h2>There is one question left.</h2>
                <p>Take a breath, then open the moment I made for you.</p>
                <button type="button" onClick={() => setRevealed(true)}>
                  Reveal the question <Heart size={16} />
                </button>
              </>
            )}
          </section>

          {content.effects.musicUrl && (
            <div className="proposal-audio">
              <Music2 size={18} />
              <audio controls loop src={content.effects.musicUrl}>
                Your browser does not support audio playback.
              </audio>
            </div>
          )}

          <footer className="proposal-finale">
            <div>♡</div>
            <h2>
              {content.closing ||
                "No matter what tomorrow brings, I will always be grateful for this moment with you."}
            </h2>
            <p>{content.from}</p>
            {branded && <small>MADE WITH LOVE ON YELEBE</small>}
          </footer>
        </main>
      )}

      <style jsx>{`
        .proposal-site {
          --proposal-accent: #e8c68c;
          position: relative;
          isolation: isolate;
          overflow: hidden;
          min-height: 100vh;
          padding: 0 22px;
          color: #fff8ed;
          background:
            radial-gradient(ellipse at 50% 0%, #756044 0%, transparent 48%),
            linear-gradient(155deg, #171719, #302a29 55%, #171719);
        }
        .proposal-header {
          max-width: 1100px;
          min-height: 72px;
          margin: auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          color: #ffffff9c;
          font-size: 9px;
          letter-spacing: 2.5px;
        }
        .proposal-header span:first-child {
          font-weight: 800;
          color: #fff;
          letter-spacing: 3px;
        }
        .proposal-header i {
          color: var(--proposal-accent);
          font-style: normal;
        }
        .proposal-cover {
          position: relative;
          min-height: calc(100svh - 72px);
          max-width: 900px;
          margin: auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 75px 18px;
          overflow: hidden;
        }
        .proposal-ring {
          position: absolute;
          aspect-ratio: 1;
          border: 1px solid #e8c68c30;
          border-radius: 50%;
          pointer-events: none;
        }
        .proposal-ring-one {
          width: min(66vw, 550px);
          animation: proposal-rotate 50s linear infinite;
        }
        .proposal-ring-two {
          width: min(48vw, 390px);
          border-style: dashed;
          animation: proposal-rotate 65s linear infinite reverse;
        }
        .proposal-box {
          width: 116px;
          height: 116px;
          display: grid;
          place-items: center;
          margin-bottom: 34px;
          border: 1px solid #e8c68c88;
          border-radius: 50%;
          box-shadow: 0 0 70px #e8c68c25;
          color: var(--proposal-accent);
          font:
            70px Georgia,
            serif;
          animation: proposal-glow 4s ease-in-out infinite;
        }
        .proposal-kicker {
          font-size: 9px;
          letter-spacing: 3px;
          color: var(--proposal-accent);
          font-weight: 700;
        }
        .proposal-cover h1,
        .proposal-chapter h1 {
          font:
            400 clamp(42px, 7vw, 76px)/1.13 Georgia,
            serif;
          letter-spacing: -2px;
          margin: 22px 0;
        }
        .proposal-cover h1 em,
        .proposal-chapter h1 em {
          color: var(--proposal-accent);
          font-weight: 400;
        }
        .proposal-cover > p {
          max-width: 480px;
          color: #ffffffa8;
          line-height: 1.9;
          font-size: 14px;
        }
        .proposal-open,
        .proposal-question button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 28px;
          padding: 15px 25px;
          border: 1px solid #e8c68c88;
          border-radius: 40px;
          color: #fff;
          background: #e8c68c18;
          font: inherit;
          font-size: 11px;
          letter-spacing: 1px;
          cursor: pointer;
          transition:
            background 0.25s,
            transform 0.25s;
        }
        .proposal-open:hover,
        .proposal-question button:hover {
          background: #e8c68c38;
          transform: translateY(-3px);
        }
        .proposal-cover small {
          margin-top: 35px;
          color: #ffffff70;
          font-size: 10px;
          letter-spacing: 1px;
        }
        .proposal-story {
          max-width: 1000px;
          margin: auto;
          padding: 75px 0 30px;
        }
        .proposal-chapter {
          text-align: center;
          padding: 50px 10px 80px;
        }
        .proposal-chapter p {
          max-width: 600px;
          margin: 0 auto;
          color: #ffffffb5;
          font:
            18px/1.9 Georgia,
            serif;
          white-space: pre-wrap;
        }
        .proposal-line {
          margin-top: 35px;
          color: var(--proposal-accent);
          letter-spacing: 7px;
        }
        .proposal-letter {
          max-width: 760px;
          margin: 0 auto 90px;
          padding: clamp(30px, 6vw, 68px);
          color: #453b31;
          background: linear-gradient(145deg, #fffaf0, #eee3d0);
          border-radius: 4px 28px 4px 28px;
          box-shadow: 0 35px 100px #0005;
        }
        .proposal-letter > span {
          font-size: 9px;
          letter-spacing: 2.5px;
          color: #92764e;
          font-weight: 700;
        }
        .proposal-letter h2 {
          font:
            italic 32px Georgia,
            serif;
          margin: 28px 0;
        }
        .proposal-letter p {
          font:
            17px/2 Georgia,
            serif;
          white-space: pre-wrap;
        }
        .proposal-signature {
          text-align: right;
          margin-top: 40px;
          font:
            italic 22px Georgia,
            serif;
          color: #92764e;
        }
        .proposal-memories {
          text-align: center;
          margin-bottom: 90px;
        }
        .proposal-photo-row {
          display: flex;
          justify-content: center;
          align-items: flex-start;
          gap: 20px;
          flex-wrap: wrap;
          margin-top: 35px;
        }
        .proposal-photo-row figure {
          width: min(29%, 280px);
          min-width: 180px;
          margin: 0;
          padding: 10px 10px 16px;
          background: #fff9ef;
          box-shadow: 0 18px 45px #0004;
          transform: rotate(-2deg);
        }
        .proposal-photo-row figure:nth-child(even) {
          transform: rotate(2deg) translateY(18px);
        }
        .proposal-photo-row img {
          width: 100%;
          height: 270px;
          object-fit: cover;
        }
        .proposal-photo-row figcaption {
          padding: 12px 4px 0;
          color: #594b3a;
          font:
            italic 13px Georgia,
            serif;
        }
        .proposal-memory-placeholder {
          max-width: 650px;
          margin: 0 auto 90px;
          padding: 55px 20px;
          text-align: center;
          border: 1px solid #e8c68c55;
          background: #ffffff08;
        }
        .proposal-memory-placeholder span {
          display: block;
          color: var(--proposal-accent);
          font:
            70px Georgia,
            serif;
        }
        .proposal-memory-placeholder strong {
          letter-spacing: 4px;
          font-size: 12px;
        }
        .proposal-memory-placeholder p {
          color: #ffffff8c;
          font-size: 12px;
        }
        .proposal-question {
          max-width: 760px;
          margin: 0 auto 60px;
          padding: 65px 25px;
          text-align: center;
          border-top: 1px solid #ffffff25;
          border-bottom: 1px solid #ffffff25;
        }
        .proposal-question-mark {
          width: 62px;
          height: 62px;
          display: grid;
          place-items: center;
          margin: 0 auto 28px;
          border: 1px solid #e8c68c88;
          border-radius: 50%;
          color: var(--proposal-accent);
          font:
            34px Georgia,
            serif;
        }
        .proposal-question h2 {
          font:
            clamp(27px, 4vw, 43px)/1.3 Georgia,
            serif;
          margin: 22px auto;
          max-width: 680px;
        }
        .proposal-question > p,
        .proposal-question-note {
          color: #ffffffa8;
          line-height: 1.8;
        }
        .proposal-question-note {
          max-width: 570px;
          margin: 20px auto;
        }
        .proposal-audio {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin: 40px auto;
        }
        .proposal-audio audio {
          max-width: 280px;
          width: 100%;
          height: 38px;
        }
        .proposal-finale {
          text-align: center;
          padding: 65px 10px 75px;
        }
        .proposal-finale > div {
          font:
            48px Georgia,
            serif;
          color: var(--proposal-accent);
        }
        .proposal-finale h2 {
          max-width: 700px;
          margin: 25px auto;
          font:
            clamp(25px, 4vw, 40px)/1.35 Georgia,
            serif;
        }
        .proposal-finale p {
          color: var(--proposal-accent);
          font:
            italic 20px Georgia,
            serif;
        }
        .proposal-finale small {
          display: block;
          margin-top: 35px;
          color: #ffffff70;
          font-size: 8px;
          letter-spacing: 3px;
        }
        .proposal-rose {
          --proposal-accent: #edb4c4;
        }
        .proposal-sunshine {
          --proposal-accent: #f5d28e;
        }
        .proposal-forest {
          --proposal-accent: #c3d3a9;
        }
        .proposal-midnight {
          --proposal-accent: #c0c7ff;
        }
        @keyframes proposal-rotate {
          to {
            transform: rotate(1turn);
          }
        }
        @keyframes proposal-glow {
          0%,
          100% {
            box-shadow: 0 0 45px #e8c68c20;
            transform: scale(1);
          }
          50% {
            box-shadow: 0 0 85px #e8c68c45;
            transform: scale(1.05);
          }
        }
        @media (max-width: 650px) {
          .proposal-header {
            font-size: 7px;
            letter-spacing: 1px;
          }
          .proposal-cover {
            min-height: 80svh;
          }
          .proposal-ring {
            width: 95vw;
          }
          .proposal-ring-two {
            width: 72vw;
          }
          .proposal-photo-row figure {
            width: 44%;
            min-width: 0;
          }
          .proposal-photo-row img {
            height: 190px;
          }
          .proposal-letter p {
            font-size: 15px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .proposal-site * {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* CLASSIC EXPERIENCE                                                         */
/* -------------------------------------------------------------------------- */

function ClassicExperience({
  content,
  branded,
  opened,
  setOpened,
  revealed,
  setRevealed,
  personalPhotos,
}: ExperienceProps) {
  const theme = themeContent[content.theme];

  return (
    <>
      <div className="recipient-grain" />

      <div className="recipient-top">
        <span>
          {branded ? (
            <>
              YELEBE <i>♥</i>
            </>
          ) : (
            "A PERSONAL MOMENT"
          )}
        </span>
        <span>A MOMENT MADE FOR YOU</span>
      </div>

      {!opened ? (
        <section className={`recipient-cover classic-${content.theme}`}>
          <div className="cover-orbit">✧</div>

          <div className="cover-flower">
            {content.language === "am" ? "✿" : "♡"}
          </div>

          <div className="cover-kicker">{theme.eyebrow}</div>

          <h1>{content.to}</h1>

          <p>{content.opening}</p>

          <button
            className="open-gift"
            type="button"
            onClick={() => setOpened(true)}
          >
            <span>{theme.coverButton}</span>
            <Heart size={16} />
          </button>

          <small>Created with care by {content.from}</small>
        </section>
      ) : (
        <section className={`recipient-story classic-${content.theme}`}>
          <div className="story-heading">
            <span>
              {theme.storyLabel} · {content.to.toUpperCase()}
            </span>

            <h1>{content.opening}</h1>

            <div className="story-divider">✧　♡　✧</div>
          </div>

          <article className="letter-card">
            <p className="letter-label">
              A NOTE FROM {content.from.toUpperCase()}
            </p>

            <h2>{theme.letterTitle}</h2>

            <p className="letter-message">{content.message}</p>

            <div className="letter-sign">With love, {content.from}</div>
          </article>

          {personalPhotos.length > 0 ? (
            <section className="memory-wall floating-photos">
              <div className="memory-heading">
                <span>{theme.galleryLabel}</span>
                <h2>{theme.galleryTitle}</h2>
              </div>

              <div className="memory-grid">
                {personalPhotos.map((photo, index) => (
                  <figure
                    className={`memory-photo photo-${index % 4}`}
                    key={photo.id}
                  >
                    <img
                      src={photo.url}
                      alt={photo.alt || photo.caption || "A special memory"}
                    />
                    {photo.caption && <figcaption>{photo.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </section>
          ) : (
            <section className="memory-wall">
              <div className="memory-heading">
                <span>{theme.galleryLabel}</span>

                {branded ? (
                  <>
                    <h2>YELEBE</h2>
                    <p>Make every moment mean more.</p>
                  </>
                ) : (
                  <>
                    <h2>A PLACE FOR MEMORIES</h2>
                    <p>Every beautiful moment deserves to be remembered.</p>
                  </>
                )}
              </div>
            </section>
          )}

          {content.reveal && (
            <section className="surprise-section">
              <div className="surprise-seal">✧</div>

              <p>{theme.surpriseTitle}</p>

              {revealed ? (
                <div className="revealed-note">{content.reveal}</div>
              ) : (
                <button
                  className="reveal-button"
                  type="button"
                  onClick={() => setRevealed(true)}
                >
                  Tap to reveal your surprise
                  <ArrowDown size={16} />
                </button>
              )}
            </section>
          )}

          {content.effects.musicUrl && (
            <div className="recipient-audio">
              <audio controls loop src={content.effects.musicUrl}>
                Your browser does not support audio playback.
              </audio>
            </div>
          )}

          <div className="recipient-finale">
            <div>✦</div>

            <h2>
              {content.closing ||
                "Some feelings deserve their own little world."}
            </h2>

            <p>{branded ? "Made with love, on Yelebe." : "Made with love."}</p>

            <Heart size={18} />
          </div>
        </section>
      )}

      <style jsx>{`
        .classic-rose {
          --classic-accent: #ed9dbb;
        }

        .classic-rose .cover-flower {
          color: #f4a9c5;
          text-shadow: 0 0 35px #f4a9c599;
        }

        .classic-rose .letter-card {
          border: 1px solid #e9b4c8;
          border-radius: 24px 4px 24px 4px;
          box-shadow: 0 30px 80px #4a183333;
        }

        .classic-rose .story-divider {
          color: #ed9dbb;
        }

        .classic-sunshine {
          --classic-accent: #f7c66d;
        }

        .classic-sunshine .cover-flower {
          color: #f7c66d;
          font-size: 75px;
          text-shadow: 0 0 40px #f7c66d88;
        }

        .classic-sunshine .letter-card {
          border-radius: 18px;
          border: 2px solid #e9bd75;
          box-shadow: 0 25px 70px #49301d33;
        }

        .classic-sunshine .open-gift {
          border-radius: 12px;
        }

        .classic-sunshine .story-divider {
          color: #f7c66d;
        }

        .classic-forest {
          --classic-accent: #b6d19d;
        }

        .classic-forest .cover-flower {
          color: #b6d19d;
        }

        .classic-forest .letter-card {
          border-radius: 3px;
          border-left: 6px solid #829d75;
          background: #f5f0df;
        }

        .classic-forest .memory-photo {
          border: 8px solid #f5f0df;
          box-shadow: 0 15px 35px #10271d55;
        }

        .classic-forest .story-divider {
          color: #b6d19d;
        }

        .classic-midnight {
          --classic-accent: #b4c0ff;
        }

        .classic-midnight .cover-flower {
          color: #b4c0ff;
          text-shadow: 0 0 45px #8e9effaa;
        }

        .classic-midnight .letter-card {
          background: linear-gradient(145deg, #f5f1e9, #e4e2f0);
          border: 1px solid #aab7ff77;
          border-radius: 5px;
          box-shadow: 0 30px 90px #090e2a66;
        }

        .classic-midnight .story-divider {
          color: #aab7ff;
        }

        @media (prefers-reduced-motion: reduce) {
          .classic-forest *,
          .classic-sunshine *,
          .classic-rose *,
          .classic-midnight * {
            scroll-behavior: auto;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </>
  );
}
