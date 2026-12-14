import { useRef } from 'react'
import { LiquidGlassWordmarkFooter } from './ui/liquid-glass-wordmark-footer'
import { author, navigation, repository } from '../content'

export default function Footer({ theme }) {
  const light = theme === 'light'
  const image = light ? '/honey.svg' : '/gold.svg'
  const backdrop = useRef(null)
  return (
    <div className="footer-scene">
      <div className="backdrop" ref={backdrop} style={{ backgroundImage: `url(${image})` }} aria-hidden="true"/>
      <div className="wrap">
        <LiquidGlassWordmarkFooter wordmark="SWE334" brand={author} brandHref="#home"
          brandIcon={<img src="/mark.svg" width="32" height="32" alt=""/>}
          title="Уншсанд баярлалаа!"
          description="Дараагийн мөр код дээр уулзъя."
          theme={theme} accent="#ffda3d"
          glass={{ blur: 18, opacity: 0.32, saturation: 1.2, edge: 0.8, distortion: 36, tint: light ? '#fff8e5' : '#17140f' }}
          refractionImage={image} refractionTargetRef={backdrop}
          groups={[
            { title: 'Хуудас', links: navigation.slice(0, 2) },
            { title: 'Тэмдэглэл', links: navigation.slice(2) },
            { title: 'Холбоос', links: [
              { label: 'Кофе өгөх', href: '#coffee' },
              { label: 'GitHub', href: repository },
            ] },
          ]}
          copyright={'© 2026 ' + author}/>
      </div>
    </div>
  )
}
