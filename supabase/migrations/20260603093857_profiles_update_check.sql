-- profiles UPDATE 정책에 WITH CHECK 추가: 본인 행의 id 재할당 방지
drop policy "profiles: 본인 수정" on public.profiles;

create policy "profiles: 본인 수정"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);
