import { SettingsForm } from '@/components/admin/SettingsForm';
import { getPublicSettings } from '@/lib/data';
export default async function Page() { return <SettingsForm start={await getPublicSettings()} />; }
