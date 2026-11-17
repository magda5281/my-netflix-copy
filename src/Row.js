import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import MovieInfo from './MovieInfo';
import { isInList } from './myList';
import './Row.scss';
import './genericStyles/icon.scss';

const Row = ({ title, movies, large, onShowDetails, myList = [], onAdd, onRemove }) => {
  // ID of the poster the mouse is over. Kept as the movie's own id (a number);
  // the old code read it back from the page as text, so "123" never equalled 123
  // and the info panel never appeared.
  const [hoveredId, setHoveredId] = useState(null);

  // Carousel: the track scrolls sideways; the arrows show only when there is
  // more to see in that direction.
  const trackRef = useRef(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);

  const updateArrows = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setCanGoBack(track.scrollLeft > 0);
    // -1 allows for rounding when the browser zoom isn't 100%
    setCanGoForward(track.scrollLeft + track.clientWidth < track.scrollWidth - 1);
  }, []);

  useEffect(() => {
    updateArrows();
    window.addEventListener('resize', updateArrows);
    return () => window.removeEventListener('resize', updateArrows);
  }, [movies, updateArrows]);

  // Move by most of the visible width, keeping one card from the old view on screen.
  const scroll = (direction) => {
    const track = trackRef.current;
    track.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: 'smooth' });
  };

  return (
    <section className='rows'>
      <div className='row'>
        <h2 className='row__title'>{title}</h2>
        <div className={`row__carousel ${large ? 'row__carousel--large' : ''}`}>
          {canGoBack && (
            <button
              className='row__arrow row__arrow--back'
              onClick={() => scroll(-1)}
              aria-label={`Previous ${title}`}
            >
              <FaChevronLeft />
            </button>
          )}
          <div className='row__track' ref={trackRef} onScroll={updateArrows}>
            {movies.map((movie) => {
              const isHovered = movie.id === hoveredId;
              const inList = isInList(movie, myList);
              const image = large ? movie.poster_path : movie.backdrop_path;
              if (!image) return null;
              return (
                <div
                  key={movie.id}
                  className='row__poster'
                  onMouseEnter={() => setHoveredId(movie.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  <img
                    className={`row__posterImg ${large ? 'row__posterLarge' : ''} ${
                      isHovered ? 'imageHovered' : ''
                    }`}
                    src={`https://image.tmdb.org/t/p/w500${image}`}
                    alt={movie.title || movie.original_title || movie.name}
                    onClick={() => onShowDetails(movie)}
                    onLoad={updateArrows}
                  />
                  <MovieInfo
                    movie={movie}
                    className={isHovered ? 'visible' : 'hidden'}
                    // show + if not saved yet, − if it's already in My List
                    onAdd={inList ? undefined : onAdd}
                    onRemove={inList ? onRemove : undefined}
                    onShowDetails={onShowDetails}
                    showPar={true}
                  />
                </div>
              );
            })}
          </div>
          {canGoForward && (
            <button
              className='row__arrow row__arrow--forward'
              onClick={() => scroll(1)}
              aria-label={`More ${title}`}
            >
              <FaChevronRight />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default Row;
