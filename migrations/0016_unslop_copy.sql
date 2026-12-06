-- Copy pass from the unslop design review: headlines and labels end without a full stop,
-- the tagline reads in sentence case, and the hero headline says what this club is using
-- facts already on the site (student-led, FoET, since 2023). Each update only applies while
-- the field still holds the original seeded text, so later edits from /admin are never overwritten.
UPDATE settings SET value = '"Students building robots at FoET since 2023"'
  WHERE key = 'heroHeadline' AND value = '"Where robots are built and ideas come alive."';
UPDATE settings SET value = REPLACE(value, 'by building real machines."', 'by building real machines"')
  WHERE key = 'heroSubhead';
UPDATE settings SET value = '"Innovate, build, compete"'
  WHERE key = 'tagline' AND value = '"Innovate. Build. Compete."';
UPDATE settings SET value = '"Build with us"'
  WHERE key = 'joinHeading' AND value = '"Build with us."';
UPDATE settings SET value = '"A student-led robotics community that learns by building"'
  WHERE key = 'aboutHeading' AND value = '"A student-led robotics community that learns by building."';
UPDATE settings SET value = REPLACE(value, 'curiosity becomes engineering."', 'curiosity becomes engineering"')
  WHERE key = 'vision';
