import AlarmHistoryCard from '../components/dashboard/AlarmHistory'
import SectionPage from '../components/layout/SectionPage'

export default function AlarmHistory() {
  return <SectionPage title="Alarm history">{(data, now) => <AlarmHistoryCard alarms={data.alarms} now={now} />}</SectionPage>
}
