import WhyChooseUsHeader from './WhyChooseUsHeader'
import WhyChooseUsFeatures from './WhyChooseUsFeatures'
import WhyChooseUsImage from './WhyChooseUsImage'
import { WHY_CHOOSE_US_FEATURES, WHY_CHOOSE_US_IMAGE } from '../../data/whyChooseUsData'

/**
 * WHY CHOOSE US — SECTION ORCHESTRATOR
 * Editorial composition: header + supporting photograph on the left, the
 * four numbered features as a hairline-separated list on the right. The CTA
 * listed in the brief is intentionally not rendered: its natural target
 * (#contact) does not exist yet, and no broken links ship — render it inside
 * WhyChooseUsHeader once a contact section lands.
 */
export default function WhyChooseUsSection() {
  return (
    <section id="why-choose-us" className="wcu" aria-labelledby="wcu-heading">
      <div className="wcu__inner">
        <div className="wcu__main">
          <WhyChooseUsHeader />
          <WhyChooseUsImage image={WHY_CHOOSE_US_IMAGE} />
        </div>
        <WhyChooseUsFeatures features={WHY_CHOOSE_US_FEATURES} />
      </div>
    </section>
  )
}
