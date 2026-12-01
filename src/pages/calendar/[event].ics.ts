import type { APIRoute } from 'astro';
import calendar from '../../data/calendar.json';
export function getStaticPaths(){return calendar.map(event => ({params:{event:event.id},props:{event}}));}
export const GET: APIRoute = ({props,site}) => {
  const {event} = props;
  const text = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MyTaxBuddy//Tax Calendar//EN','BEGIN:VEVENT',
    'UID:' + event.id + '-' + event.date + '@' + site?.hostname,'DTSTAMP:' + event.lastVerified.replaceAll('-','') + 'T000000Z',
    'DTSTART;VALUE=DATE:' + event.date.replaceAll('-',''),'SUMMARY:' + event.title,'URL:' + event.source,
    'BEGIN:VALARM','TRIGGER:-P7D','ACTION:DISPLAY','DESCRIPTION:MyTaxBuddy tax calendar reminder','END:VALARM','END:VEVENT','END:VCALENDAR'];
  return new Response(text.join('\r\n') + '\r\n',{headers:{'Content-Type':'text/calendar; charset=utf-8'}});
};
