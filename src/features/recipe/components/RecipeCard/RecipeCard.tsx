import { useRef, useState } from 'react';
import type { MouseEvent, PointerEvent as ReactPointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { ClockIcon, HeartIcon, ImageBrokenIcon, StarIcon, ChefHatIcon, CoinIcon, MoonIcon, CookingPotIcon, KnifeIcon} from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import type { Difficulty, Recipe } from '../../types/recipes';
import { ROUTES } from '@/config/routes';
import { toggleFavorite } from '../../api/recipes';
import './RecipeCard.css';

type RecipeCardProps = {
  recipe: Recipe;
};

// How far (px) the card must be dragged right before releasing counts as "like".
const SWIPE_LIKE_THRESHOLD = 100;
// Below this (px), a pointer down/up is treated as a tap, not a drag, so the
// card's own navigation still works for a normal click.
const DRAG_CLICK_THRESHOLD = 8;

// How many of the 3 chef-hat icons are filled in to represent each difficulty level.
const DIFFICULTY_LEVEL: Record<Difficulty, number> = { EASY: 1, MEDIUM: 2, HARD: 3 };

export function RecipeCard({ recipe }: RecipeCardProps) {
  const { t } = useTranslation('common');
  const translation = recipe.translations?.[0];
  const totalTime = recipe.preparationTime + recipe.cookingTime + recipe.restTime;
  const imageUrl = recipe.images?.[0];
  const [isFavorited, setIsFavorited] = useState(recipe.isFavorited ?? false);
  const [syncedFavorited, setSyncedFavorited] = useState(recipe.isFavorited ?? false);

  const dragState = useRef<{ startX: number } | null>(null);
  const wasDraggedRef = useRef(false);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  // Keep the local (optimistic) state in sync when the server sends a fresh value,
  // without wiping out an in-flight optimistic toggle. Done during render (not an
  // effect) per React's guidance for resetting state when a prop changes.
  if ((recipe.isFavorited ?? false) !== syncedFavorited) {
    setSyncedFavorited(recipe.isFavorited ?? false);
    setIsFavorited(recipe.isFavorited ?? false);
  }

  const addFavoriteOptimistic = () => {
    if (isFavorited) return;
    setIsFavorited(true);
    toggleFavorite(recipe.slug).catch(() => {
      setIsFavorited(false);
    });
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLAnchorElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragState.current = { startX: event.clientX };
    wasDraggedRef.current = false;
    setIsDragging(true);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLAnchorElement>) => {
    if (!dragState.current) return;
    const delta = event.clientX - dragState.current.startX;
    if (Math.abs(delta) > DRAG_CLICK_THRESHOLD) {
      wasDraggedRef.current = true;
    }
    // Only swiping right reveals the "like" action for now; clamp the left side.
    setDragX(Math.max(0, delta));
  };

  const endDrag = () => {
    if (!dragState.current) return;
    dragState.current = null;
    setIsDragging(false);

    if (dragX > SWIPE_LIKE_THRESHOLD) {
      addFavoriteOptimistic();
    }
    setDragX(0);
  };

  const handleClick = (event: MouseEvent) => {
    // A drag ending in a click shouldn't also navigate to the recipe detail.
    if (wasDraggedRef.current) {
      event.preventDefault();
    }
  };

  const swipeProgress = Math.min(1, dragX / SWIPE_LIKE_THRESHOLD);

  return (
    <div className="recipe-card-wrapper">
      <div className="recipe-card-swipe-hint" style={{ opacity: swipeProgress }}>
        <HeartIcon size={32} weight="fill" />
      </div>

      <Link
        to={ROUTES.RECIPE_DETAIL(recipe.slug)}
        className={`recipe-card${isDragging ? ' recipe-card-dragging' : ''}`}
        style={dragX ? { transform: `translateX(${dragX}px)` } : undefined}
        draggable={false}
        onDragStart={(event) => event.preventDefault()}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClick={handleClick}
      >
        <div className="recipe-card-image">
          {imageUrl ? (
            <img src={imageUrl} alt={translation?.name || 'Recette'} draggable={false} />
          ) : (
            <div className="recipe-card-image-placeholder">
              <ImageBrokenIcon size={28} weight="light" />
            </div>
          )}
        </div>

        <div className="recipe-card-content">
          <h3 className="recipe-card-title">{translation?.name || 'Sans nom'}</h3>

          <div className="recipe-card-footer">
            <span className="recipe-card-rating recipe-card-stars" aria-label={`${recipe.note}/5`}>
              <span className="recipe-card-rating-track">
                {[1, 2, 3, 4, 5].map((value) => (
                  <StarIcon key={value} size={25} />
                ))}
              </span>
              <span
                className="recipe-card-rating-fill"
                style={{ width: `${Math.max(0, Math.min(100, (recipe.note / 5) * 100))}%` }}
              >
                {[1, 2, 3, 4, 5].map((value) => (
                  <StarIcon key={value} size={25} weight="fill" />
                ))}
              </span>
            </span>

            <div className="recipe-card-difficulty-price">
              <span className="recipe-card-rating" aria-label={recipe.difficulty ?? undefined}>
                <span className="recipe-card-rating-track">
                  {[1, 2, 3].map((value) => (
                    <ChefHatIcon key={value} size={25} />
                  ))}
                </span>
                <span
                  className="recipe-card-rating-fill"
                  style={{ width: `${((recipe.difficulty ? DIFFICULTY_LEVEL[recipe.difficulty] : 0) / 3) * 100}%` }}
                >
                  {[1, 2, 3].map((value) => (
                    <ChefHatIcon key={value} size={25} weight="fill" />
                  ))}
                </span>
              </span>
              {/* TODO: fill width is a placeholder until price tiers (€ / €€ / €€€) are defined. */}
              <span className="recipe-card-rating" aria-label={recipe.price != null ? `${recipe.price} €` : undefined}>
                <span className="recipe-card-rating-track">
                  {[1, 2, 3].map((value) => (
                    <CoinIcon key={value} size={25} />
                  ))}
                </span>
                <span className="recipe-card-rating-fill" style={{ width: '0%' }}>
                  {[1, 2, 3].map((value) => (
                    <CoinIcon key={value} size={25} weight="fill" />
                  ))}
                </span>
              </span>
            </div>

            <div className="recipe-card-time">
              <span className="meta-item">
                <KnifeIcon size={25} /> {recipe.preparationTime} {t('recipes.minutes')}
              </span>
              <span className="meta-item">
                <MoonIcon size={25} /> {recipe.restTime} {t('recipes.minutes')}
              </span>
              <span className="meta-item">
                <CookingPotIcon size={25} /> {recipe.cookingTime} {t('recipes.minutes')}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
