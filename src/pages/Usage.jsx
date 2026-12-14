import UsageChart from '../components/dashboard/UsageChart'
import SectionPage from '../components/layout/SectionPage'

export default function Usage() {
  return <SectionPage title="Usage">{(data) => <UsageChart history={data.usageHistory} />}</SectionPage>
}
