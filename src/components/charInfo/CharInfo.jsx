import { Link } from 'react-router-dom';
import {useState, useEffect} from 'react';
import PropTypes from 'prop-types';

import useMarvelService from '../../services/MarvelService';
import setContent from '../../utils/setContent.jsx';

import './charInfo.scss';

const CharInfo = (props) => {

    const [char, setChar] = useState(null);

    const {getCharacter, clearError, process, setProcess} = useMarvelService();

    const updateChar = () => {
        const {charId} = props;
        if (!charId) {
            return;
        }
         
        clearError();
        getCharacter(charId)
            .then(onCharLoaded)
            .then(() => setProcess('confirmed'))   
    }

    const onCharLoaded = (char) => {
        if (char.description === '') {
            char.description = 'There is no description for this character';
        }
        if (char.description.length > 150) {
            char.description = char.description.slice(0, 150) + '...';
        }
        setChar(char);
    }

    useEffect(() => {
        updateChar();
        // eslint-disable-next-line
    }, [props.charId]);

    return (
        <div className="char__info" id='char_info'>
            {setContent(process, View, char)}
        </div>
    )
    
}

const View = ({data}) => {
    const {name, description, thumbnail, homepage, wiki, comics} = data;
    //console.log(comics[0].resourceURI.slice(43));
    let imgStyle = {'objectFit': 'cover',};
    if (thumbnail === 'http://i.annihil.us/u/prod/marvel/i/mg/b/40/image_not_available.jpg') {
        imgStyle = {'objectFit': 'contain',}
    }
    
    return (
        <>
            <div className="char__basics">
                <img src={thumbnail} alt="abyss" style={imgStyle}/>
                <div>
                    <div className="char__info-name">{name}</div>
                    <div className="char__btns">
                        <a href={homepage} className="button button__main">
                            <div className="inner">homepage</div>
                        </a>
                        <a href={wiki} className="button button__secondary">
                            <div className="inner">Wiki</div>
                        </a>
                    </div>
                </div>
            </div>
            <div className="char__descr">
                {description}
            </div>
            <div className="char__comics">Comics:</div>
            <ul className="char__comics-list">
                {comics && comics.length > 0 ? comics.slice(0, 10).map((item, i) => (
                    <li key={i} className="char__comics-item">
                        {item || 'No name'}
                    </li>
                )) : 'There is no comics with this character'}
            </ul>
        </>
    )
}

CharInfo.propTypes = {
    charId: PropTypes.number
}

export default CharInfo;