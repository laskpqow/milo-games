DO $$
DECLARE
  existing_constraint_definition text;
  existing_game_check text;
BEGIN
  SELECT pg_get_constraintdef(oid)
  INTO existing_constraint_definition
  FROM pg_constraint
  WHERE conrelid = 'public.game_scores'::regclass
    AND conname = 'game_scores_game_check'
    AND contype = 'c';

  IF existing_constraint_definition IS NULL THEN
    RAISE EXCEPTION 'Constraint public.game_scores_game_check was not found';
  END IF;

  existing_game_check := substring(
    existing_constraint_definition
    FROM 8
    FOR char_length(existing_constraint_definition) - 8
  );

  ALTER TABLE public.game_scores
    DROP CONSTRAINT game_scores_game_check;

  EXECUTE format(
    'ALTER TABLE public.game_scores ADD CONSTRAINT game_scores_game_check CHECK ((%s) OR game = %L)',
    existing_game_check,
    'ping-pong'
  );
END;
$$;
