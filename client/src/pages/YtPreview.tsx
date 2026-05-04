/*  were getting the layout from the assets*/
import { useSearchParams } from 'react-router-dom'
import {yt_html} from '../assets/assets'
import { useAuth } from '../context/AuthContext'
const YtPreview = () => {
  /* first we will get the search params (title, url) */
  const [searchParamss] = useSearchParams()
  const thumbnail_url = searchParamss.get('thumbnail_url') || ''
  const title = searchParamss.get('title') || ''
  const { user } = useAuth()

   // get first name from email (before the @)
  const emailFirstName = user?.email?.split('@')[0] || 'Mohamed Krouf'
  // get initial for avatar
  const initial = user?.name?.charAt(0).toUpperCase() || 'M'

  /* we will insert those in the imported html */
  const new_html = yt_html
    .replace('%%THUMBNAIL_URL%%', thumbnail_url)
    .replace('%%TITLE%%', title)
    .replace('%%CHANNEL_NAME%%', emailFirstName)
    .replace('%%USER_INITIAL%%', initial)
    .replace('%%USER_INITIAL%%', initial)

  return (
    <div className='fixed inset-0 z-100 bg-black'>
        <iframe srcDoc={new_html} width='100%' height='100%' allowFullScreen ></iframe>
    </div>
  )
}

export default YtPreview