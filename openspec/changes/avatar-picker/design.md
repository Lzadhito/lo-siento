# Design

- **An id, not a link.** The profile stores `fox`, never a URL. The database checks the shape, so nobody can put a link or text in front of their friends. An id this version doesn't know shows the letter.
- **Null means the letter.** Going back to the letter saves `null` rather than leaving the field out, because sync skips missing fields and the server would keep the old image.
- **Friends read it from `my_friends()`.** The feed looks the avatar up by person, so `friend_feed()` stays as it is. The profile row itself stays closed to friends.
- **Faceless (FB-055).** Ears, markings and beaks tell the animals apart. The ids didn't change, so avatars people already picked change with the new version.
- **Saved on tap.** The picker sits outside the profile form, so it doesn't wait for Save or touch what is typed there.
