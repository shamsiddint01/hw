import { useTranslation } from 'react-i18next'
import { Loading } from '../../components/ui/Loading'

export function RouteLoading() {
  const { t } = useTranslation()

  return (
    <div className="route-pending">
      <Loading label={t('common.loading')} />
    </div>
  )
}
