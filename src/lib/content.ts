import * as simpleIcons from 'simple-icons';
// content/ 아래 JSON을 빌드 시점에 읽어 온다. 문구는 모두 JSON에서 온다.
import profile from '../../content/profile.json';
import about from '../../content/about.json';
import highlights from '../../content/highlights.json';
import skills from '../../content/skills.json';
import experience from '../../content/experience.json';
import projectsIndex from '../../content/projects.json';

export { profile, about, highlights, skills, experience };

export type Period = { start: string; end: string | null; label?: string };
export type Link = { type: string; label: string; href: string; note?: string };

export const projects = [...projectsIndex.items].sort((a, b) => a.order - b.order);

const detailModules = import.meta.glob('../../content/projects/*.json', { eager: true }) as Record<
  string,
  { default: any }
>;

export const projectDetails: Record<string, any> = Object.fromEntries(
  Object.values(detailModules).map((m) => [m.default.id, m.default]),
);

/** JSON의 "assets/..." 경로를 사이트 절대 경로로 */
export const asset = (src: string) => (src.startsWith('/') || src.startsWith('http') ? src : `/${src}`);

export const formatPeriod = (p?: Period | null) => {
  if (!p) return '';
  if (p.end) return `${p.start} – ${p.end}${p.label ? ` (${p.label})` : ''}`;
  return p.label ? `${p.start} – ${p.label}` : p.start;
};

export const projectHref = (id: string) => `/projects/${id}/`;

// ─── 기술 스택: 로고(simple-icons, CC0)와 사용 프로젝트 ───

const iconOf = (slug?: string) => {
  if (!slug) return null;
  if (slug.startsWith('img:')) return { img: asset(slug.slice(4)), bg: '#ffffff', fg: '#000000' };
  const key = 'si' + slug.charAt(0).toUpperCase() + slug.slice(1);
  const ic = (simpleIcons as any)[key];
  if (!ic) return null;
  const hex = ic.hex as string;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return { svg: `<path d="${ic.path}"/>`, title: ic.title as string, bg: `#${hex}`, fg: lum > 0.6 ? '#1f1a16' : '#ffffff' };
};

export const skillGroups = (skills as any).groups.map((g: any) => ({
  ...g,
  items: g.items.map((it: any) => {
    const used = it.projects
      ? projects.filter((p: any) => it.projects.includes(p.id))
      : it.match
        ? projects.filter((p: any) => p.stack.some((s: string) => it.match.includes(s)))
        : [];
    return {
      ...it,
      icon: iconOf(it.icon),
      used: used.map((p: any) => ({ id: p.id, title: p.shortTitle ?? p.title.replace(/\s*\(.*\)/, ''), href: p.detailPage ? projectHref(p.id) : null })),
    };
  }),
}));
