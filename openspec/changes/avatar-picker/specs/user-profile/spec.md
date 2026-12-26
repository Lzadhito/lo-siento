## ADDED Requirements

### Requirement: Pick an avatar
Profile SHALL let the person pick an avatar from images that ship with the app, or go back to the first letter of their name. A tap SHALL save it, also offline, without changing unsaved edits in the profile form. The images SHALL be faceless: no eyes, blush or mouth. The app SHALL NOT offer photo upload.

#### Scenario: Pick one
- **WHEN** the person taps "Change avatar" and then an image
- **THEN** the sheet closes and the image shows on Profile and at the top right

#### Scenario: Back to the letter
- **WHEN** the person picks the first letter of their name
- **THEN** the letter shows again, also on their other phone after sync

#### Scenario: Image this version doesn't have
- **WHEN** the saved avatar is not in this version of the app
- **THEN** the first letter of the name shows
