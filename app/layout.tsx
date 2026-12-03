import type {ReactNode} from 'react';
import './globals.css';
export const metadata={title:'مانیسا | خانه هوشمند',description:'خانه‌ای که با شما هماهنگ است'};
export default function Layout({children}:{children:ReactNode}){return <html lang="fa" dir="rtl"><body>{children}</body></html>}