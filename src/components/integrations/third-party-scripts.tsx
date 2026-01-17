'use client';

import { useIntegrations } from '@/contexts/integrations-context';
import Script from 'next/script';

export function ThirdPartyScripts() {
  const { getIntegration, getCredentials } = useIntegrations();

  const gaIntegration = getIntegration('google-analytics');
  const gaCredentials = getCredentials('google-analytics');

  const hotjarIntegration = getIntegration('hotjar');
  const hotjarCredentials = getCredentials('hotjar');

  const fbIntegration = getIntegration('facebook');
  const fbCredentials = getCredentials('facebook');

  const twitterIntegration = getIntegration('twitter');
  const twitterCredentials = getCredentials('twitter');

  const pinterestIntegration = getIntegration('pinterest');
  const pinterestCredentials = getCredentials('pinterest');

  return (
    <>
      {/* Google Analytics */}
      {gaIntegration?.connected && gaCredentials?.measurementId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaCredentials.measurementId}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${gaCredentials.measurementId}');
            `}
          </Script>
        </>
      )}

      {/* Hotjar */}
      {hotjarIntegration?.connected && hotjarCredentials?.siteId && (
        <Script id="hotjar" strategy="afterInteractive">
          {`
            (function(h,o,t,j,a,r){
              h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
              h._hjSettings={hjid:${hotjarCredentials.siteId},hjsv:6};
              a=o.getElementsByTagName('head')[0];
              r=o.createElement('script');r.async=1;
              r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
              a.appendChild(r);
            })(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');
          `}
        </Script>
      )}

      {/* Facebook Pixel */}
      {fbIntegration?.connected && fbCredentials?.pixelId && (
        <Script id="facebook-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${fbCredentials.pixelId}');
            fbq('track', 'PageView');
          `}
        </Script>
      )}

      {/* Twitter Pixel */}
      {twitterIntegration?.connected && twitterCredentials?.pixelId && (
        <Script id="twitter-pixel" strategy="afterInteractive">
          {`
            !function(e,t,n,s,u,a){e.twq||(s=e.twq=function(){s.exe?s.exe.apply(s,arguments):s.queue.push(arguments);
            },s.version='1.1',s.queue=[],u=t.createElement(n),u.async=!0,u.src='https://static.ads-twitter.com/uwt.js',
            a=t.getElementsByTagName(n)[0],a.parentNode.insertBefore(u,a))}(window,document,'script');
            twq('config','${twitterCredentials.pixelId}');
          `}
        </Script>
      )}

      {/* Pinterest Tag */}
      {pinterestIntegration?.connected && pinterestCredentials?.tagId && (
        <Script id="pinterest-tag" strategy="afterInteractive">
          {`
            !function(e){if(!window.pintrk){window.pintrk=function(){window.pintrk.queue.push(Array.prototype.slice.call(arguments))};
            var n=window.pintrk;n.queue=[],n.version="3.0";var t=document.createElement("script");t.async=!0,t.src=e;
            var r=document.getElementsByTagName("script")[0];r.parentNode.insertBefore(t,r)}}("https://s.pinimg.com/ct/core.js");
            pintrk('load', '${pinterestCredentials.tagId}');
            pintrk('page');
          `}
        </Script>
      )}
    </>
  );
}
