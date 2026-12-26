import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ChevronDown, ChevronUp, PlayCircle } from 'lucide-react';
import './CourseVideos.css';
import { getCourseContent } from '../../services/api';
import Preloader from '../../components/common/Loader/Loader';
import EmptyState from '../../components/common/EmptyState/EmptyState';
import getErrorMessage from '../../utils/getErrorMessage';

const CourseVideo = () => {
  const { courseId } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [course, setCourse] = useState(null);

  useEffect(() => {
    const fetchCourseContent = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
        // Returns 403 unless the user is enrolled, owns the course, or is an admin.
        const response = await getCourseContent(courseId, token);
        setCourse(response.data);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourseContent();
  }, [courseId]);

  const [activeModule, setActiveModule] = useState(0);
  const [activeLesson, setActiveLesson] = useState({ moduleIndex: 0, lessonIndex: 0 });

  if (loading) {
    return <Preloader />;
  }

  if (error?.response?.status === 403) {
    return (
      <EmptyState
        variant="auth"
        title="Enroll to watch"
        message="Lessons are available once you enroll in this course."
        actionLabel="Go to course"
        actionTo={`/courses/${courseId}`}
      />
    );
  }

  if (error && error.response?.status !== 404) {
    return (
      <EmptyState
        variant="error"
        title="Couldn't load lessons"
        message={getErrorMessage(error, 'Something went wrong. Please try again.')}
        actionLabel="Retry"
        onAction={() => window.location.reload()}
      />
    );
  }

  if (!course) {
    return (
      <EmptyState
        variant="not-found"
        title="Course not found"
        message="The course you're looking for doesn't exist or has been removed."
        actionLabel="Browse Courses"
        actionTo="/courses"
      />
    );
  }

  const currentLesson = course.modules?.[activeLesson.moduleIndex]?.lessons?.[activeLesson.lessonIndex];

  if (!currentLesson) {
    return (
      <EmptyState
        variant="empty"
        title="No lessons yet"
        message="This course doesn't have any lessons yet."
        actionLabel="Back to course"
        actionTo={`/courses/${courseId}`}
      />
    );
  }

  return (
    <div className="video-page">
      <div className="video-content">
        <div className="video-player">
          <iframe
            src={currentLesson.videoUrl}
            title={currentLesson.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>
        <div className="lesson-info">
          <h1>{currentLesson.title}</h1>
          <p>{currentLesson.description}</p>
        </div>
      </div>

      <div className="course-sidebar">
        <h2>{course.title}</h2>
        <div className="modules-list">
          {course.modules.map((module, moduleIndex) => (
            <div key={moduleIndex} className="module-item">
              <button
                className="module-header"
                onClick={() => setActiveModule(moduleIndex === activeModule ? -1 : moduleIndex)}
              >
                <span>{module.title}</span>
                {moduleIndex === activeModule ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>
              {moduleIndex === activeModule && (
                <ul className="lessons-list">
                  {module.lessons.map((lesson, lessonIndex) => (
                    <li
                      key={lessonIndex}
                      className={`lesson-item ${activeLesson.moduleIndex === moduleIndex &&
                        activeLesson.lessonIndex === lessonIndex
                          ? 'active'
                          : ''
                        }`}
                      onClick={() => setActiveLesson({ moduleIndex, lessonIndex })}
                    >
                      <PlayCircle size={16} />
                      <span>{lesson.title}</span>
                      <span>{lesson.duration}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CourseVideo;
