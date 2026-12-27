import { Activity, BadgeCheck, Bot, Briefcase, Building2, CalendarCheck, Car, ChartColumn, ClipboardList, Clock, Cloud, Code, Compass, FileText, Globe, Handshake, Headset, KeyRound, LifeBuoy, LockKeyhole, Mail, MapPin, Megaphone, MessageCircle, Monitor, PenTool, Phone, Radio, Rocket, Search, Server, ShieldCheck, Smartphone, Sparkles, Star, Trash2, Tv, Users, Wrench } from "lucide-react";

const rules = [
  [/whatsapp|plain|engage|communicat|message/i, MessageCircle], [/email/i, Mail], [/phone/i, Phone], [/location|on site/i, MapPin],
  [/scope|pric|invoice|agreement|terms|report/i, FileText], [/security|cyber|confidential/i, ShieldCheck], [/support|help|qa /i, LifeBuoy],
  [/discover|audit|review found|monitor/i, Search], [/design|\bui\b|\bplan\b/i, PenTool], [/launch|start/i, Rocket], [/build|engineer|work$/i, Code],
  [/match|partner/i, Handshake], [/hour|flexible|morning|afternoon/i, Clock], [/evening|portal review/i, Activity], [/decision/i, BadgeCheck],
  [/tell us|request|include/i, ClipboardList], [/small|business profile/i, Building2], [/startup|founder/i, Sparkles], [/team|capacity|person/i, Users],
  [/media|broadcast|radio/i, Radio], [/removal|recovery|filed/i, Trash2], [/presence|social|stories|post/i, Megaphone], [/reputation|industry|employer/i, Star],
  [/travel/i, Globe], [/roku|fire tv|webos|tv/i, Tv], [/carplay|android auto|in-car/i, Car], [/mobile/i, Smartphone], [/front|web/i, Monitor],
  [/back end|data|database/i, Server], [/cloud|devops/i, Cloud], [/workplace|it /i, Headset], [/\bai\b|automation/i, Bot], [/analytic/i, ChartColumn],
  [/access|key/i, KeyRound], [/protect|safe/i, LockKeyhole], [/consult|strategy/i, Compass], [/developer|software/i, Code], [/app/i, Wrench], [/date|schedule/i, CalendarCheck],
];

/** An icon that draws itself in, then keeps a gentle motion. */
export default function AnimIcon({ label }) {
  const Glyph = rules.find(([re]) => re.test(label))?.[1] ?? Briefcase;
  return <span className="anim-icon" aria-hidden="true"><Glyph strokeWidth={1.7} /></span>;
}
