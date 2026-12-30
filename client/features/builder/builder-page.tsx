import { useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router';
import { builderBudgets, builderColours, builderKinds, occasions } from '@shared/builder-options';
import { formatDay } from '@shared/karachi-time';
import { composeMessage } from '@shared/whatsapp';
import { ChoiceChips, toggle, toOptions } from '@client/components/choice-chips';
import { SelectField, TextField } from '@client/components/field';
import { MessagePreview } from '@client/components/message-preview';
import { PictureChoice } from '@client/components/picture-choice';
import { builderItemsQuery, homeQuery } from '@client/lib/queries';

type Choices = {
  kind: string;
  inside: string[];
  other: string;
  budget: string;
  colour: string;
  occasion: string;
  date: string;
  card: string;
};

const startingChoices: Choices = {
  kind: builderKinds[0],
  inside: [],
  other: '',
  budget: builderBudgets[1],
  colour: builderColours[0].name,
  occasion: occasions[0],
  date: '',
  card: '',
};

const legendClass = 'display-title pb-3 text-3xl leading-tight';

const colourOptions = builderColours.map(({ name, swatch }) => ({
  value: name,
  label: (
    <>
      <span
        aria-hidden="true"
        className="-ml-1.5 size-6 rounded-full border border-outline/60"
        style={{ backgroundColor: swatch }}
      />
      {name}
    </>
  ),
}));

const describe = (choices: Choices) =>
  composeMessage(`Salam! I want to make my own ${choices.kind.toLowerCase()}.`, [
    [
      'Inside',
      [...choices.inside, choices.other.trim()].filter(Boolean).join(', ') || 'please suggest',
    ],
    ['Budget', choices.budget],
    ['Colour', choices.colour],
    ['Occasion', choices.occasion],
    ['Date', choices.date && formatDay(choices.date, { year: 'numeric' })],
    ['Card', choices.card],
  ]);

export const BuilderPage = () => {
  const { data: items } = useSuspenseQuery(builderItemsQuery);
  const { settings } = useSuspenseQuery(homeQuery).data;
  const [choices, setChoices] = useState(startingChoices);

  const change = (changes: Partial<Choices>) =>
    setChoices((current) => ({ ...current, ...changes }));

  const toggleInside = (name: string) =>
    setChoices((current) => ({ ...current, inside: toggle(current.inside, name) }));

  return (
    <div className="page-width pb-15">
      <title>{`Make your own | ${settings.shopName}`}</title>
      <Link to="/" className="inline-block leading-[52px]">
        &larr; {settings.shopName}
      </Link>
      <h1 className="mt-1 mb-7 display-title text-[clamp(42px,5.4vw,68px)] leading-none">
        Make your own basket or bouquet
      </h1>
      <div className="flex flex-col items-start gap-10 md:flex-row md:gap-16">
        <div className="flex w-full min-w-0 flex-col gap-9 md:flex-[1.7]">
          <ChoiceChips
            legend="What shall we make?"
            legendClass={legendClass}
            options={toOptions(builderKinds)}
            selected={[choices.kind]}
            onPick={(kind) => change({ kind })}
          />
          <fieldset className="min-w-0">
            <legend className={legendClass}>What goes inside?</legend>
            <div className="grid grid-cols-2 gap-x-2.5 gap-y-4.5 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-4.5">
              {items.map(({ id, name, photo }) => (
                <PictureChoice
                  key={id}
                  name={name}
                  photo={photo}
                  isSelected={choices.inside.includes(name)}
                  onPick={() => toggleInside(name)}
                />
              ))}
            </div>
            <div className="mt-5">
              <TextField
                label="Anything else you want inside"
                placeholder="Bangles, mehndi, a perfume, a toy"
                maxLength={160}
                value={choices.other}
                onChange={({ target }) => change({ other: target.value })}
              />
            </div>
          </fieldset>
          <ChoiceChips
            legend="Your budget"
            legendClass={legendClass}
            options={toOptions(builderBudgets)}
            selected={[choices.budget]}
            onPick={(budget) => change({ budget })}
          />
          <ChoiceChips
            legend="Colours"
            legendClass={legendClass}
            options={colourOptions}
            selected={[choices.colour]}
            onPick={(colour) => change({ colour })}
          />
        </div>
        <div className="flex w-full min-w-0 flex-col gap-4.5 rounded-lg bg-blush p-5 md:flex-1 md:p-8">
          <h2 className="display-title text-[34px] leading-tight">
            Your {choices.kind.toLowerCase()}
          </h2>
          <SelectField
            label="Occasion"
            value={choices.occasion}
            onChange={({ target }) => change({ occasion: target.value })}
          >
            {occasions.map((occasion) => (
              <option key={occasion}>{occasion}</option>
            ))}
          </SelectField>
          <TextField
            label="Date you need it"
            type="date"
            value={choices.date}
            onChange={({ target }) => change({ date: target.value })}
          />
          <TextField
            label="Words for the card"
            maxLength={120}
            value={choices.card}
            onChange={({ target }) => change({ card: target.value })}
          />
          <MessagePreview number={settings.whatsappNumber} message={describe(choices)} />
          <p className="text-base text-muted">We reply with the final price before you pay.</p>
        </div>
      </div>
    </div>
  );
};
