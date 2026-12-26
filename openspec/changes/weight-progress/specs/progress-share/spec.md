# Spec Delta

## ADDED Requirements

### Requirement: Progress picture
Profile SHALL offer a picture of the person's progress, made on the phone at story size (1080 x 1920), and pass it to the phone's share menu. Where the browser can't share a picture, it SHALL be offered as a download. The person SHALL see the picture first and choose what it shows. Body weight SHALL only be on it when the person picks it. It SHALL hold no name.

#### Scenario: Share
- **WHEN** the person taps "Share picture"
- **THEN** the phone's share menu opens with the picture

#### Scenario: Body weight
- **WHEN** the person has not picked body weight
- **THEN** the picture has none
