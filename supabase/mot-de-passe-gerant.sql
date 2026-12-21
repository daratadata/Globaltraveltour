-- Si le gérant oublie son mot de passe : remplacez le numéro et le mot de passe, puis Run.
-- Effacez ensuite ce texte de l'éditeur.
update auth.users set encrypted_password = extensions.crypt('NOUVEAU-MOT-DE-PASSE', extensions.gen_salt('bf', 10))
 where id = (select id from public.profiles where phone = '+2250000000000' and role = 'gerant')
returning id;   -- doit afficher une ligne
