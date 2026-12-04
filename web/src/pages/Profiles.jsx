import { createMemo, Errored, For, Loading } from 'solid-js';

import { api } from '../api.js';

export default function Profiles() {
  const reply = createMemo(() => api.profiles());
  const profiles = () => reply()?.data?.profiles ?? [];

  return (
    <>
      <h1>Profiles</h1>
      <Errored fallback={(err) => <p class="error">Could not load profiles: {String(err())}</p>}>
        <Loading fallback={<p class="muted">Loading profiles…</p>}>
          <table>
            <thead><tr><th>Name</th><th>Revision</th><th>Family</th><th>Shape</th><th>Image</th><th>Promoted</th></tr></thead>
            <tbody>
              <For each={profiles()}>{(profile) => (
                <tr>
                  <td class="mono">{profile.name}</td>
                  <td class="mono" title={profile.revision_id}>#{profile.revision_number} {profile.revision_id.slice(0, 12)}…</td>
                  <td>{profile.family ?? '—'}</td>
                  <td>{profile.vcpu} vCPU / {profile.memory_gib} GiB</td>
                  <td>{profile.distro} {profile.release} {profile.arch}</td>
                  <td><span class={['badge', { promoted: profile.promoted }]}>{profile.promoted ? 'promoted' : 'candidate'}</span></td>
                </tr>
              )}</For>
            </tbody>
          </table>
          <p class="muted">A profile revision is content addressed; a promoted revision is what alias labels resolve to.</p>
        </Loading>
      </Errored>
    </>
  );
}
