'use client';

import React from 'react';

interface MediaRendererProps {
  content: string;
}

export function MediaRenderer({ content }: MediaRendererProps) {
  const parseContent = (text: string): React.ReactNode[] => {
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    
    const mediaPattern = /\{\{(youtube|vimeo|video|audio):([^}]+)\}\}/g;
    let match;
    
    while ((match = mediaPattern.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(
          <span key={`text-${lastIndex}`}>
            {text.slice(lastIndex, match.index)}
          </span>
        );
      }
      
      const [, type, value] = match;
      
      if (type === 'youtube') {
        parts.push(
          <div key={`youtube-${match.index}`} className="my-6 aspect-video rounded-lg overflow-hidden">
            <iframe
              src={`https://www.youtube.com/embed/${value}`}
              className="w-full h-full"
              allowFullScreen
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              title="YouTube video"
            />
          </div>
        );
      } else if (type === 'vimeo') {
        parts.push(
          <div key={`vimeo-${match.index}`} className="my-6 aspect-video rounded-lg overflow-hidden">
            <iframe
              src={`https://player.vimeo.com/video/${value}`}
              className="w-full h-full"
              allowFullScreen
              allow="autoplay; fullscreen; picture-in-picture"
              title="Vimeo video"
            />
          </div>
        );
      } else if (type === 'video') {
        parts.push(
          <div key={`video-${match.index}`} className="my-6 aspect-video rounded-lg overflow-hidden bg-black">
            <video
              src={value}
              controls
              className="w-full h-full object-contain"
            >
              Your browser does not support the video tag.
            </video>
          </div>
        );
      } else if (type === 'audio') {
        parts.push(
          <div key={`audio-${match.index}`} className="my-6 p-4 bg-muted rounded-lg">
            <audio
              src={value}
              controls
              className="w-full"
            >
              Your browser does not support the audio element.
            </audio>
          </div>
        );
      }
      
      lastIndex = match.index + match[0].length;
    }
    
    if (lastIndex < text.length) {
      parts.push(
        <span key={`text-end`}>
          {text.slice(lastIndex)}
        </span>
      );
    }
    
    return parts;
  };
  
  return <>{parseContent(content)}</>;
}

export function renderContentWithMedia(content: string): React.ReactNode[] {
  const paragraphs = content.split('\n\n');
  
  return paragraphs.map((paragraph, index) => {
    const hasMedia = /\{\{(youtube|vimeo|video|audio):([^}]+)\}\}/.test(paragraph);
    
    if (hasMedia) {
      return <MediaRenderer key={index} content={paragraph} />;
    }
    
    return <p key={index}>{paragraph}</p>;
  });
}
