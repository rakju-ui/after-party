# Class XII After Party

## 1. Put it online
Upload this folder to Netlify (drag and drop), Vercel or GitHub Pages. Copy the site address.

## 2. Turn on Google sign-in
1. In Google Cloud Console, create a project, set up the OAuth consent screen (External) and publish it.
2. Create an OAuth client ID of type "Web application".
   Authorised redirect URI: https://ohytjknobouqddcjxita.supabase.co/auth/v1/callback
3. In Supabase: Authentication > Sign In / Providers > Google. Paste the client ID and secret, then enable it.
4. In Supabase: Authentication > URL Configuration. Set Site URL to your site address and add it to Redirect URLs.

## 3. Add organisers (Supabase SQL Editor)
insert into public.organisers (email) values ('organiser@gmail.com');
# SITE LINK FOR NOW : [rakju-ui.github.io/after-party/](https://rakju-ui.github.io/after-party/)
