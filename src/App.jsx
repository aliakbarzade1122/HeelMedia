import { useMemo, useState } from 'react';
import {
  Search, Play, Film, Tv, Compass, Languages, Menu, X, ChevronRight,
  ChevronLeft, SlidersHorizontal, Sparkles, Clock3, CalendarDays, Shield,
  LayoutDashboard, Plus, Clapperboard, ExternalLink, ArrowUpRight
} from 'lucide-react';

const catalog = [
  { id: 1, title: 'The Last Horizon', fa: 'آخرین افق', year: 2025, type: 'movie', genre: 'Sci-Fi', rating: '8.7', duration: '2h 08m', color: 'cover-violet', mark: 'HORIZON', desc: 'A quiet signal from the edge of space sends a small crew toward a discovery that could change how humanity sees its place in the universe.', faDesc: 'سیگنالی ناشناس از لبه فضا، گروهی کوچک را به سوی کشفی می‌برد که نگاه انسان به جایگاهش در جهان را تغییر می‌دهد.' },
  { id: 2, title: 'City of Echoes', fa: 'شهر پژواک‌ها', year: 2024, type: 'series', genre: 'Mystery', rating: '9.1', duration: '2 Seasons', color: 'cover-amber', mark: 'ECHOES', desc: 'In a city where every street has a secret, a young archivist finds a pattern hidden in forgotten recordings.', faDesc: 'در شهری که هر خیابان رازی دارد، یک بایگان جوان الگویی پنهان در صداهای فراموش‌شده پیدا می‌کند.' },
  { id: 3, title: 'Beyond the Blue', fa: 'فراتر از آبی', year: 2025, type: 'movie', genre: 'Adventure', rating: '8.3', duration: '1h 54m', color: 'cover-blue', mark: 'BEYOND', desc: 'Two siblings set out across an unfamiliar coastline to find the lighthouse their grandfather described.', faDesc: 'دو خواهر و برادر در امتداد ساحلی ناشناخته راهی سفری می‌شوند تا فانوسی را پیدا کنند که پدربزرگشان از آن گفته بود.' },
  { id: 4, title: 'Parallel', fa: 'موازی', year: 2023, type: 'series', genre: 'Drama', rating: '8.9', duration: '3 Seasons', color: 'cover-rose', mark: 'PARALLEL', desc: 'Three lives intersect over one winter, revealing how a single choice can echo across generations.', faDesc: 'سه زندگی در یک زمستان به هم می‌رسند و نشان می‌دهند یک انتخاب چگونه می‌تواند در نسل‌ها بازتاب پیدا کند.' },
  { id: 5, title: 'The Quiet Machine', fa: 'ماشین خاموش', year: 2024, type: 'movie', genre: 'Thriller', rating: '8.1', duration: '1h 47m', color: 'cover-green', mark: 'Q/M', desc: 'An engineer returns to an abandoned research facility and discovers that its final experiment was never switched off.', faDesc: 'مهندسی به یک مرکز تحقیقاتی متروکه بازمی‌گردد و متوجه می‌شود آخرین آزمایش آن هرگز متوقف نشده است.' },
  { id: 6, title: 'Northbound', fa: 'رو به شمال', year: 2022, type: 'series', genre: 'Adventure', rating: '8.5', duration: '2 Seasons', color: 'cover-slate', mark: 'NORTH', desc: 'A group of strangers follow an old map through remote landscapes, each searching for a different kind of home.', faDesc: 'گروهی از غریبه‌ها با نقشه‌ای قدیمی از سرزمین‌های دور می‌گذرند و هرکدام به دنبال معنای متفاوتی از خانه هستند.' }
];

const copy = {
  en: {
    discover: 'Discover your next story', sub: 'A curated place for films and series worth your time.',
    home: 'Home', movies: 'Movies', series: 'Series', explore: 'Explore',
    search: 'Search titles, genres...', featured: 'FEATURED PICK', watch: 'Explore title',
    trending: 'Popular this week', latest: 'Recently added', viewAll: 'View all',
    all: 'All', film: 'Movies', show: 'Series', empty: 'No titles found. Try another search.',
    catalog: 'The collection', catalogSub: 'Find something worth watching.',
    admin: 'Admin', adminTitle: 'Content studio', adminSub: 'A private workspace for managing the HeelMedia catalogue.',
    adminNote: 'The secure admin sign-in and database will be connected in the next development phase.',
    manage: 'Management preview', add: 'Add title', title: 'Title', kind: 'Type',
    year: 'Release year', genre: 'Genre', status: 'Status', published: 'Published',
    draft: 'Draft', footer: 'Stories stay with us.', rights: 'Only authorized download sources will be listed.',
    back: 'Back to collection', details: 'Overview', links: 'Download options',
    noLinks: 'Download links will appear here when an authorized source is added.',
    language: 'Language', menu: 'Menu'
  },
  fa: {
    discover: 'داستان بعدی‌ات را کشف کن', sub: 'جایی برای پیدا کردن فیلم‌ها و سریال‌های ارزشمند.',
    home: 'خانه', movies: 'فیلم‌ها', series: 'سریال‌ها', explore: 'کاوش',
    search: 'جست‌وجوی عنوان، ژانر...', featured: 'پیشنهاد ویژه', watch: 'مشاهده عنوان',
    trending: 'محبوب‌های این هفته', latest: 'تازه‌اضافه‌شده‌ها', viewAll: 'مشاهده همه',
    all: 'همه', film: 'فیلم‌ها', show: 'سریال‌ها', empty: 'موردی پیدا نشد؛ عبارت دیگری را امتحان کن.',
    catalog: 'آرشیو', catalogSub: 'چیزی ارزشمند برای تماشا پیدا کن.',
    admin: 'مدیریت', adminTitle: 'استودیوی محتوا', adminSub: 'فضای اختصاصی مدیریت آرشیو HeelMedia.',
    adminNote: 'ورود امن مدیر و دیتابیس در مرحله بعد توسعه متصل می‌شوند.',
    manage: 'پیش‌نمایش مدیریت', add: 'افزودن عنوان', title: 'عنوان', kind: 'نوع',
    year: 'سال انتشار', genre: 'ژانر', status: 'وضعیت', published: 'منتشرشده',
    draft: 'پیش‌نویس', footer: 'داستان‌ها با ما می‌مانند.', rights: 'فقط منابع دانلود دارای مجوز نمایش داده می‌شوند.',
    back: 'بازگشت به آرشیو', details: 'معرفی', links: 'گزینه‌های دانلود',
    noLinks: 'پس از افزودن منبع مجاز، لینک‌های دانلود اینجا نمایش داده می‌شوند.',
    language: 'زبان', menu: 'منو'
  }
};

function Cover({ item, large = false }) {
  return <div className={`cover ${item.color} ${large ? 'cover-large' : ''}`}>
    <div className="cover-grain" />
    <span className="cover-kicker">HEELMEDIA ORIGINALS</span>
    <strong>{item.mark}</strong>
    <span className="cover-bottom">{item.year} · {item.genre.toUpperCase()}</span>
  </div>;
}

function App() {
  const [lang, setLang] = useState('en');
  const [page, setPage] = useState('home');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = copy[lang];
  const rtl = lang === 'fa';

  const filtered = useMemo(() => catalog.filter(item => {
    const matchesType = filter === 'all' || item.type === filter;
    const text = `${item.title} ${item.fa} ${item.genre}`.toLowerCase();
    return matchesType && text.includes(query.toLowerCase());
  }), [filter, query]);

  const openItem = item => { setSelected(item); setPage('detail'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const navigate = next => { setPage(next); setSelected(null); setMobileOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const nav = <>
    <button className={page === 'home' ? 'nav-link active' : 'nav-link'} onClick={() => navigate('home')}>{t.home}</button>
    <button className={page === 'movies' ? 'nav-link active' : 'nav-link'} onClick={() => { setFilter('movie'); navigate('movies'); }}>{t.movies}</button>
    <button className={page === 'series' ? 'nav-link active' : 'nav-link'} onClick={() => { setFilter('series'); navigate('series'); }}>{t.series}</button>
    <button className={page === 'explore' ? 'nav-link active' : 'nav-link'} onClick={() => navigate('explore')}>{t.explore}</button>
  </>;

  return <div className={rtl ? 'app rtl' : 'app'} dir={rtl ? 'rtl' : 'ltr'}>
    <header className="topbar">
      <button className="brand" onClick={() => navigate('home')} aria-label="HeelMedia home">
        <span className="brand-mark"><Clapperboard size={19} /></span><span>HEEL<span>MEDIA</span></span>
      </button>
      <nav className="desktop-nav">{nav}</nav>
      <div className="top-actions">
        <label className="searchbox"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.search}/></label>
        <button className="language-button" onClick={() => setLang(lang === 'en' ? 'fa' : 'en')} title={t.language}><Languages size={17}/><span>{lang.toUpperCase()}</span></button>
        <button className="icon-button mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label={t.menu}>{mobileOpen ? <X/> : <Menu/>}</button>
      </div>
    </header>

    {mobileOpen && <div className="mobile-nav">{nav}</div>}

    {page === 'admin' ? <main className="page-wrap admin-page">
      <div className="eyebrow"><Shield size={14}/> PRIVATE WORKSPACE</div>
      <h1>{t.adminTitle}</h1><p className="muted">{t.adminSub}</p>
      <div className="notice"><Shield size={18}/><span>{t.adminNote}</span></div>
      <section className="admin-stats"><div><span>{t.film}</span><b>03</b></div><div><span>{t.show}</span><b>03</b></div><div><span>{t.status}</span><b>06</b></div></section>
      <div className="section-heading"><div><span className="eyebrow">WORKSPACE</span><h2>{t.manage}</h2></div><button className="primary-button" disabled><Plus size={16}/>{t.add}</button></div>
      <div className="admin-table"><div className="table-head"><span>{t.title}</span><span>{t.kind}</span><span>{t.year}</span><span>{t.status}</span></div>
        {catalog.map(item => <div className="table-row" key={item.id}><span>{rtl ? item.fa : item.title}</span><span>{item.type === 'movie' ? t.film : t.show}</span><span>{item.year}</span><span className="status-pill">{t.published}</span></div>)}
      </div>
    </main> : selected && page === 'detail' ? <main className="page-wrap detail-page">
      <button className="back-button" onClick={() => navigate('home')}><ChevronLeft size={16}/>{t.back}</button>
      <div className="detail-hero"><Cover item={selected} large/><div className="detail-copy"><span className="eyebrow">{selected.genre} · {selected.year}</span><h1>{rtl ? selected.fa : selected.title}</h1><div className="meta-line"><span>★ {selected.rating}</span><span>{selected.duration}</span><span>{selected.type === 'movie' ? t.film : t.show}</span></div><h3>{t.details}</h3><p>{rtl ? selected.faDesc : selected.desc}</p><div className="download-panel"><h3>{t.links}</h3><p>{t.noLinks}</p></div></div></div>
    </main> : <main className="page-wrap">
      {page === 'home' && <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><Sparkles size={14}/>{t.featured}</div><h1>{t.discover}</h1><p>{t.sub}</p><button className="primary-button" onClick={() => openItem(catalog[0])}><Play size={16} fill="currentColor"/>{t.watch}</button>
          <div className="hero-meta"><span><CalendarDays size={14}/> 2025</span><span><Film size={14}/> Sci-Fi</span><span>★ 8.7</span></div>
        </div><div className="hero-art"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-monolith"><span>HM</span></div><div className="hero-caption">A NEW WORLD<br/>OF STORIES</div></div>
      </section>}
      <section className="catalog-section">
        <div className="section-heading"><div><span className="eyebrow">{page === 'home' ? 'CURATED FOR YOU' : 'HEELMEDIA LIBRARY'}</span><h2>{page === 'home' ? t.trending : t.catalog}</h2><p className="muted">{page === 'home' ? t.sub : t.catalogSub}</p></div><button className="text-button" onClick={() => navigate('explore')}>{t.viewAll}<ArrowUpRight size={16}/></button></div>
        <div className="filter-row"><div className="filter-tabs">{[['all',t.all],['movie',t.film],['series',t.show]].map(([key,label]) => <button key={key} onClick={() => setFilter(key)} className={filter === key ? 'filter active' : 'filter'}>{label}</button>)}</div><span className="result-count"><SlidersHorizontal size={14}/>{filtered.length} TITLES</span></div>
        <div className="movie-grid">{filtered.map(item => <button className="movie-card" key={item.id} onClick={() => openItem(item)}><Cover item={item}/><div className="movie-info"><div className="movie-title-row"><h3>{rtl ? item.fa : item.title}</h3><span className="rating">★ {item.rating}</span></div><p>{item.year} <i/> {item.genre} <i/> {item.type === 'movie' ? t.film : t.show}</p></div></button>)}</div>
        {filtered.length === 0 && <div className="empty-state">{t.empty}</div>}
      </section>
      <section className="bottom-cta"><div><span className="eyebrow">HEELMEDIA</span><h2>{t.latest}</h2><p>{t.rights}</p></div><button className="outline-button" onClick={() => navigate('explore')}>{t.explore}<ChevronRight size={16}/></button></section>
    </main>}

    <footer className="footer"><div className="footer-brand"><span className="brand-mark"><Clapperboard size={17}/></span><b>HEELMEDIA</b></div><span>{t.footer}</span><span className="footer-right">© 2026 HEELMEDIA</span></footer>
    <button className="admin-shortcut" onClick={() => navigate('admin')} title={t.admin}><LayoutDashboard size={17}/><span>{t.admin}</span></button>
  </div>;
}

export default App;
