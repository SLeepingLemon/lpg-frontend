import Card from '../common/Card'
import EmptyState from '../common/EmptyState'
import AddDeviceButton from './AddDeviceButton'

export default function NoDeviceCard() {
  return (
    <Card className="flex flex-col items-center">
      <EmptyState title="No device yet" message="Add your Smart LPG device to see its readings." />
      <AddDeviceButton />
    </Card>
  )
}
