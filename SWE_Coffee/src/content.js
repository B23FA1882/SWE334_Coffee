import {
  SiHtml5, SiJavascript, SiReact, SiReactrouter, SiPostgresql, SiNodedotjs,
  SiVercel, SiVitest, SiTypescript, SiVite,
} from 'react-icons/si'
import { Accessibility, Braces, ClipboardCheck, ShieldCheck } from 'lucide-react'

export const author = 'B23FA1882'
export const repository = 'https://github.com/B23FA1882/SWE334_Coffee'
export const navigation = [
  { href: '#home', label: 'Нүүр' },
  { href: '#journey', label: 'Миний аялал' },
  { href: '#debug', label: 'Алдааны түүх' },
  { href: '#next', label: 'Дараагийн алхам' },
]

export const lessons = [
  {
    title: 'HTML + CSS', icon: SiHtml5, color: '#ff7043',
    note: 'Эхлээд хуудасныхаа бүтцийг HTML-ээр гаргаад, дараа нь CSS Grid ашиглан картуудаа дэлгэцийн өргөнд тааруулж сурлаа.',
    code: '.cards {\n  display: grid;\n  gap: 1rem;\n}',
  },
  {
    title: 'JavaScript', icon: SiJavascript, color: '#f7df1e',
    note: 'Кофены тоог өөрчлөх бүрд үнийг гараар солих хэрэггүй болсон. Тооцоог нэг функцэд бичээд сонголтоо дамжуулдаг боллоо.',
    code: 'const price = cups => cups * 5000\nprice(4) // 20000',
  },
  {
    title: 'React', icon: SiReact, color: '#61dafb',
    note: 'Сонгосон кофены тоог төлөвт хадгаллаа. Товч дарахад үнэ, сонголтын өнгө хоёр нэг утгаас зэрэг шинэчлэгддэг.',
    code: 'const [cups, setCups] = useState(1)\nsetCups(2)',
  },
  {
    title: 'Router ба олон хуудас', icon: SiReactrouter, color: '#ff646b',
    note: 'Бүтээгдэхүүн бүрд тусдаа хуудас бичихийн оронд URL-аас дугаарыг нь авч, нэг загвараар харуулж сурлаа.',
    code: '<Route path="/coffee/:id"\n  element={<Coffee />} />',
  },
  {
    title: 'API ба өгөгдөл', icon: Braces, color: '#ba9cff',
    note: 'Серверээс хариу ирлээ гээд хүсэлт заавал амжилттай гэсэн үг биш. JSON уншихаасаа өмнө төлөвийг нь шалгадаг болсон.',
    code: "const res = await fetch('/api/menu')\nif (!res.ok) throw Error(res.status)\nconst menu = await res.json()",
  },
  {
    title: 'Өгөгдлийн сан ба SQL', icon: SiPostgresql, color: '#73adff',
    note: 'Самбар дээрх мөрүүдийг тоолоход хэдэн удаа хандивласныг л мэднэ. Нийт аяганы тоог олохдоо SUM ашиглаж сурлаа.',
    code: 'SELECT COALESCE(SUM(cups), 0)\nFROM supporters;',
  },
  {
    title: 'Сервер тал', icon: SiNodedotjs, color: '#8bcf65',
    note: 'Форм дээр сонголтоо хязгаарласан ч сервер дээр утгаа дахин шалгах хэрэгтэйг ойлголоо.',
    code: 'if (![1, 2, 4].includes(cups)) {\n  return res.sendStatus(400)\n}',
  },
  {
    title: 'Нэвтрэлт ба аюулгүй байдал', icon: ShieldCheck, color: '#4dd5ae',
    note: 'Хэн нэвтэрсэн, тэр хүн юу хийж болохыг тусад нь шалгадаг. Хэрэглэгчийн мэдээллийг сервер дээрх сессээс авч сурлаа.',
    code: 'if (!req.session.user) {\n  return res.sendStatus(401)\n}',
  },
  {
    title: 'Deploy ба production', icon: SiVercel, color: '#fafafa',
    note: 'Хөгжүүлэлтийн горимд ажилласан хуудсаа нийтлэхийн өмнө build хийж, бэлэн болсон хувилбарыг нь тусад нь нээж шалгадаг боллоо.',
    code: 'npm run build\nnpm run preview',
  },
  {
    title: 'Тест ба чанар', icon: SiVitest, color: '#b6d652',
    note: 'Кофены тооцоонд хүлээж байгаа үр дүнгээ тест болгож бичсэнээр үнэ бодох кодоо өөрчлөхөд алдаа гарсан эсэхийг шууд мэддэг.',
    code: "test('2 кофе', () => {\n  expect(price(2)).toBe(10000)\n})",
  },
  {
    title: 'Хүртээмж', icon: Accessibility, color: '#6d9cfe',
    note: 'Талбарын нэрийг label-аар холбоход бичгэн дээр нь дараад ч шууд утгаа оруулж болдог. Хулганагүйгээр Tab дарж туршдаг болсон.',
    code: '<label for="donor">Нэр</label>\n<input id="donor" required />',
  },
  {
    title: 'TypeScript', icon: SiTypescript, color: '#579fff',
    note: 'Кофены боломжтой хэмжээг төрөл болгож өгвөл буруу тоо дамжуулснаа сайтаа ажиллуулахаас өмнө олж чадна.',
    code: 'type Cups = 1 | 2 | 4\nconst selected: Cups = 2',
  },
  {
    title: 'Төгсгөлийн төсөл', icon: SiVite, color: '#b497ff',
    note: 'Хандивын форм, самбар хоёрыг салгаад, хоёуланд нь хэрэгтэй өгөгдлийг нэг газар хадгалбал дүн зөрөхгүйг ойлголоо.',
    code: '<Board supporters={supporters} />',
  },
  {
    title: 'Шалгалтын бэлтгэл', icon: ClipboardCheck, color: '#ffba62',
    note: 'Давтахдаа кодоо харалгүйгээр өгөгдлийн урсгалыг тайлбарлаж байна. Жишээ нь, хуудсаа дахин нээхэд нэрс хаанаас ирдэг вэ?',
    code: "const saved = localStorage.getItem('board')\nconst board = JSON.parse(saved ?? '[]')",
  },
]

export const debugging = [
  ['Алдааг давтаж үзэх', '12, 13-р шатанд «Код нэмэх» хэсгийн жишээг бичихэд TypeScript JSX мөрүүдийг улаанаар зурж, код ажиллахгүй байлаа.'],
  ['Эхний алдааг унших', 'VS Code-ийн Problems хэсэгт хамгийн эхэнд заасан мөрийг «Код нэмэх» тайлбартай тулгаж харлаа.'],
  ['Давхаргыг нь ялгах', 'JSX-ийг хөрвүүлэх үед алдаа гарвал эхлээд файлын өргөтгөл, дараа нь TypeScript-ийн тохиргоог шалгадаг болсон.'],
  ['Засаад шалгах', 'Жишээ нь TS17004 алдаанд JSX-тэй файлаа .tsx өргөтгөлтэй хадгалж, tsconfig.json дотор jsx-ийг react-jsx болгоно. Дараа нь build хийж шалгана.'],
]

export const goals = [
  ['TypeScript-ээ гүнзгийрүүлэх', 'Кофены формоос самбар хүртэлх өгөгдөлд нэг ижил төрөл ашиглана.'],
  ['Хамтын самбар бүтээх', 'Supabase Realtime ашиглаж шинэ хандивыг бүх зочинд шууд харуулна.'],
  ['Тестээ автоматжуулах', 'Кодоо GitHub руу илгээх бүрд гар утас болон компьютерын харагдац дээр формоо шалгадаг болно.'],
]
