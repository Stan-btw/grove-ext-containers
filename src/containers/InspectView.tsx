import React, { useMemo, useState } from 'react';
import { Copy, Check, Eye, EyeOff } from 'lucide-react';
import { Button } from '@grove/ui';
import { cn } from '@grove/ui';
import type { Container } from './types';

interface InspectViewProps {
  container: Container;
}

const JSON_INDENT = 2;

export function InspectView({ container }: InspectViewProps) {
  const [copied, setCopied] = useState(false);
  const [showSecrets, setShowSecrets] = useState(false);

  const inspectJson = useMemo(() => {
    return JSON.stringify(
      {
        Id: container.id,
        Name: container.name,
        Image: container.image,
        ImageID: container.imageId,
        Created: container.createdAt,
        State: {
          Status: container.status,
          Running: container.status === 'running',
          Paused: container.status === 'paused',
          Restarting: false,
          OOMKilled: false,
          Dead: container.status === 'exited',
          StartedAt: container.startedAt ?? '',
          FinishedAt: container.status === 'exited' ? container.startedAt : '0001-01-01T00:00:00Z',
        },
        HostConfig: {
          PortBindings: Object.fromEntries(
            container.ports.map((p) => [`${p.container}/${p.protocol}`, [{ HostPort: String(p.host) }]])
          ),
          Mounts: container.mounts.map((m) => ({
            Type: m.type,
            Source: m.source,
            Target: m.destination,
            ReadOnly: !!m.readOnly,
          })),
        },
        Config: {
          Env: container.env.map((entry) => (showSecrets ? entry : redactSecret(entry))),
          Cmd: container.command?.split(' ') ?? [],
          WorkingDir: container.workingDir ?? '',
          Hostname: container.hostname ?? '',
          Labels: container.labels,
        },
        NetworkSettings: {
          Networks: Object.fromEntries(
            container.networks.map((n) => [
              n.name,
              { IPAddress: n.ipAddress ?? '', Gateway: n.gateway ?? '' },
            ])
          ),
          IPAddress: container.ipAddress ?? '',
        },
      },
      null,
      JSON_INDENT
    );
  }, [container, showSecrets]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inspectJson);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-2 border-b border-[var(--border)] px-8 py-2.5">
        <span className="text-[11px] text-[var(--muted-foreground)]">
          {inspectJson.length.toLocaleString()} chars · JSON
        </span>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setShowSecrets((visible) => !visible)}
          aria-pressed={showSecrets}
          className="h-7 gap-1.5 text-[11.5px]"
        >
          {showSecrets ? <EyeOff size={10} /> : <Eye size={10} />}
          {showSecrets ? 'Hide secrets' : 'Reveal secrets'}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={handleCopy}
          className="ml-auto h-7 gap-1.5 text-[11.5px]"
        >
          {copied ? <Check size={10} /> : <Copy size={10} />}
          {copied ? 'Copied' : 'Copy JSON'}
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto bg-[var(--sidebar-muted)] p-4">
        <pre
          className={cn(
            'font-mono text-[11.5px] leading-[1.6] text-[var(--c-t1)]',
            '[&_.json-key]:text-sky-500 [&_.json-string]:text-emerald-500/80 [&_.json-number]:text-amber-500/80 [&_.json-bool]:text-rose-500/80 [&_.json-null]:text-rose-500/80'
          )}
        >
          <code dangerouslySetInnerHTML={{ __html: highlightJson(inspectJson) }} />
        </pre>
      </div>
    </div>
  );
}

function redactSecret(entry: string): string {
  const separator = entry.indexOf('=');
  if (separator < 0) return entry;
  const key = entry.slice(0, separator);
  if (!/(pass(word)?|secret|token|api[_-]?key|private[_-]?key|credential|auth)/i.test(key)) {
    return entry;
  }
  return `${key}=••••••••`;
}

function highlightJson(json: string): string {
  return json
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(
      /("(\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+\-]?\d+)?)/g,
      (match) => {
        let cls = 'json-number';
        if (/^"/.test(match)) {
          cls = /:$/.test(match) ? 'json-key' : 'json-string';
        } else if (/true|false/.test(match)) {
          cls = 'json-bool';
        } else if (/null/.test(match)) {
          cls = 'json-null';
        }
        return `<span class="${cls}">${match}</span>`;
      }
    );
}
