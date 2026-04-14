# Wild West Showdown

Wild West Showdown is a 60-second browser game. Outlaws appear around the saloon, and you score points by shooting them before they disappear.

Open `index.html` in a browser to play.

## Goal

Get the highest score possible in one minute.

Enemies appear faster as the game goes on, and up to 10 enemies can be on screen near the end of the round.

## Controls

- Move the mouse inside the saloon to aim the gun.
- Click an enemy to shoot it.
- Click the saloon background to shoot, but this counts as a miss and plays the laugh sound.
- Use **Start showdown** to begin a round.
- Use **Play again** after the round ends to restart.
- Use **Best scores** after a round to view records.
- Use **Reset records** to clear saved records and start a fresh record history.
- Use **Back to shelf** to return to the main app launcher.

## Enemy Rules

- Each enemy stays on screen for 3 seconds.
- If an enemy disappears, your streak is not changed.
- During the last 10 seconds of the round, enemies glow as a warning.
- Enemies also glow during their final 0.75 seconds before disappearing.

## Scoring

Each correct shot gives points based on your current streak.

| Streak | Base points |
| --- | ---: |
| 0-5 | +10 |
| 6-10 | +15 |
| 11-15 | +20 |
| 16-20 | +25 |
| 21-25 | +30 |
| 26-30 | +40 |
| 31-35 | +50 |
| 36-40 | +60 |
| 41-45 | +75 |
| 46-49 | +90 |
| 50+ | +100 |

## Speed Bonus

Fast consecutive kills add a percentage bonus to the base points.

| Time between kills | Speed bonus |
| --- | ---: |
| Under 0.5 seconds | +50% |
| 0.5-0.8 seconds | +30% |
| 0.8-1.2 seconds | +10% |
| Over 1.2 seconds | No speed bonus |

The speed bonus is rounded to the nearest whole point.

## Last-Second Bonus

If you kill an enemy during its final 1 second before disappearing, you get an extra +20 points.

This bonus is added after the streak, speed, and endgame bonuses.

## Endgame Kill Bonus

Kills during the final 10 seconds get an extra multiplier.

| Game time | Kill bonus |
| --- | ---: |
| 30-50 seconds | +5% |
| 50-55 seconds | +10% |
| 55-58 seconds | +20% |
| 58-60 seconds | +25% |

## Final Kill Count Bonus

At the end of the round, your final score gets a bonus based on total kills.

| Kills | Final score bonus |
| --- | ---: |
| More than 90 | +10% |
| More than 110 | +20% |

The +20% bonus replaces the +10% bonus when you pass 110 kills.

## Score Formula

Each enemy score is calculated like this:

```text
enemy_score = round(base_points * (1 + speed_bonus + endgame_bonus)) + last_second_bonus
```

For example, a +30 base kill with a +30% speed bonus and a +25% endgame bonus becomes:

```text
round(30 * (1 + 0.30 + 0.25)) = 47
```

## Miss Penalty

If you click and miss an enemy, your streak is cut in half.

Example: a streak of 20 becomes 10.

## Saved Records

The game saves these records in your browser:

- Best score
- Best bonus
- Best kills
- Best streak

Resetting records sets every saved record back to 0. Records are stored locally in the browser with `localStorage`.
