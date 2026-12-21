-- 1. Le gérant crée d'abord un compte normal dans l'application, avec son numéro.
-- 2. Remplacez le numéro ci-dessous (indicatif compris, sans espaces), puis Run.
update public.profiles set role = 'gerant'
 where phone = '+2250000000000'
returning full_name, phone, role;   -- doit afficher une ligne
