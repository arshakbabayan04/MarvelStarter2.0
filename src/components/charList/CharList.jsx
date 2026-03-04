import {useState, useEffect, useRef, useMemo} from 'react';
import { CSSTransition, TransitionGroup } from 'react-transition-group';

import Spinner from '../spinner/Spinner';
import ErrorMessage from '../errorMessage/ErrorMessage.jsx';
import useMarvelService from '../../services/MarvelService';

import './charList.scss';

const setContent = (process, Component, newItemLoading) => {
    switch (process) {
        case 'waiting':
            return <Spinner/>;
        case 'loading':
            return newItemLoading ? <Component/> : <Spinner/>;
        case 'confirmed':
            return <Component/>
        case 'error':
            return <ErrorMessage/>;
        default:
            throw new Error('Unexpected process state');                 
    }
}

const CharList = (props) => {

    const [charList, setCharList] = useState([]);
    const [newItemLoading, setNewItemLoading] = useState(false);
    const [offset, setOffset] = useState(0);
    const [charEnded, setCharEnded] = useState(false);
    
    const {getAllCharacters, process, setProcess} = useMarvelService();

    const onCharListLoaded = (newCharList) => {
        let ended = false;
        if (newCharList.length < 5) {
            ended = true;
        }
        setCharList(charList => [...charList, ...newCharList]);
        setNewItemLoading(false);
        setOffset(offset => offset + 5);
        setCharEnded(ended);
    }

    const onRequest = (offset, initial) => {
        initial ? setNewItemLoading(false) : setNewItemLoading(true);
        getAllCharacters(offset)
        .then(onCharListLoaded)
        .then(() => setProcess('confirmed'))
    }

    const itemRefs = useRef([]);

    const focusOnItem = (id) => {
        if (!itemRefs.current) return;

        itemRefs.current.forEach(item => {
            if (item) item.classList.remove('char__item_selected');
        });

        const selectedItem = itemRefs.current[id];
        if (selectedItem) {
            selectedItem.classList.add('char__item_selected');
            selectedItem.focus();
        }
    }

    function renderItems(arr) {
        const items =  arr.map((item, i) => {
            let imgStyle = {'objectFit' : 'cover'};
            if (item.thumbnail === 'http://i.annihil.us/u/prod/marvel/i/mg/b/40/image_not_available.jpg') {
                imgStyle = {'objectFit' : 'unset'};
            }
            
            return (
                <CSSTransition 
                    timeout={500}
                    classNames="char__item"
                    key={item.id}>
                    <li 
                        ref={el => itemRefs.current[i] = el}
                        tabIndex={0}
                        className="char__item"
                        onClick={() => {
                            props.onCharSelected(item.id);
                            focusOnItem(i);
                            }}
                        onKeyDown={(e) => {
                            if (e.key === ' ' || e.key === 'Enter') {
                                props.onCharSelected(item.id);
                                focusOnItem(i);
                            }
                        }}>
                            <a href="#char_info">
                                <img src={item.thumbnail || 'http://i.annihil.us/u/prod/marvel/i/mg/b/40/image_not_available.jpg'} alt={item.name} style={imgStyle}/>
                                <div className="char__name">{item.name}</div>
                            </a>
                    </li>
                </CSSTransition>
            )
        });

        return (
            <ul className="char__grid">
                <TransitionGroup component={null}>
                    {items}
                </TransitionGroup>
            </ul>
        )
    } 

    const elements = useMemo(() => {
        return setContent(process, () => renderItems(charList), newItemLoading);
        // eslint-disable-next-line
    }, [process, charList, newItemLoading, props]);

    useEffect(() => {
        (async () => {
            await onRequest(offset, true);
        })();
        // eslint-disable-next-line
    }, []);

    return (
        <div className="char__list">
            {elements}
            <button 
                className="button button__main button__long"
                disabled={newItemLoading}
                style={{'display': charEnded ? 'none' : 'block'}}
                onClick={() => onRequest(offset)}>
                <div className="inner">load more</div>
            </button>
        </div>
    )
    
}

export default CharList;