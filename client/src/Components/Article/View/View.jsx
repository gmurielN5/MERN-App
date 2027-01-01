import React, { useContext, useRef } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Button, Container, Col } from "reactstrap"
import { AuthContext } from "../../../Context/AuthContext"
import { addLike, unLike } from "../../../Services/ContentService"
import { User } from "../../User/UserCard/User"
import { LikeButton } from "../Like/LikeButton"
import RichText from "../RichText/RichText"
import { ListTopics } from "../../Topics/ListTopics/ListTopics"
import moment from "moment"

const ViewTemplate = ({ author, article, setArticle, onEdit }) => {
  const { store, dispatch, isAuthenticated } = useContext(AuthContext)
  const { user } = store
  const isSaving = useRef(false)
  let navigate = useNavigate()
  let { articleId } = useParams()

  const like = Boolean(user) && article.likes.includes(user._id)

  const clickLikes = async () => {
    if (!isAuthenticated) {
      navigate("/login", { replace: true })
      return
    }
    if (isSaving.current) return // ignore a double click
    isSaving.current = true

    // Show the result straight away, and go back if it could not be saved
    const likes = like
      ? article.likes.filter((id) => id !== user._id)
      : [...article.likes, user._id]
    setArticle({ ...article, likes })
    const callApi = like ? unLike : addLike
    const response = await callApi(user._id, articleId, dispatch)
    const result = response ? response.data.article : article
    // Another article may have been opened in the meantime
    setArticle((current) => (current._id === article._id ? result : current))
    isSaving.current = false
  }

  return (
    <Container className="p-4">
      <div className="d-flex justify-content-between align-items-center">
        <User user={author} size="thumbnail" />
        {onEdit ? (
          <Button color="dark" outline onClick={onEdit}>
            Edit
          </Button>
        ) : null}
      </div>

      <span className="text-muted">
        {moment(article.publishedDate).format("MMM DD")} .{" "}
        {moment(article.publishedDate).fromNow()}
      </span>
      <h3 className="pt-4 pb-2">{article.title}</h3>
      <h4>{article.subtitle}</h4>
      {article.img ? (
        <img
          src={article.img}
          className="img-fluid py-4"
          alt={article.title}
        />
      ) : (
        <div className="pt-3" />
      )}
      {article.bodyText === undefined ? (
        // Written before the editor existed: plain text
        <p className="rich-text article-body">{article.body}</p>
      ) : (
        <RichText html={article.body} />
      )}
      <ListTopics topics={article.topic ?? []} />
      <Col className="d-flex justify-content-end px-0 pb-4">
        <p className="text-muted">{article.likes.length} </p>
        <LikeButton like={like} onClick={clickLikes} />
      </Col>
    </Container>
  )
}

export default ViewTemplate
