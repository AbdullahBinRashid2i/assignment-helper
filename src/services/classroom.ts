import { Course, Assignment, Announcement, AssignmentCategory } from '../types';
import { getAccessToken } from './auth';

// Categorize assignment based on title, description, or coursework type
export function inferCategory(title: string, description: string = ''): AssignmentCategory {
  const combined = `${title} ${description}`.toLowerCase();
  if (combined.match(/\b(code|python|java|c\+\+|javascript|algorithm|function|debug|program|git|sql)\b/)) {
    return 'code';
  }
  if (combined.match(/\b(essay|paper|thesis|argument|analysis|reflection|prospectus|literature|draft)\b/)) {
    return 'essay';
  }
  if (combined.match(/\b(lab|experiment|hypothesis|kinetics|microscope|protocol|observation|spectrophotometry)\b/)) {
    return 'lab';
  }
  if (combined.match(/\b(proof|induction|matrix|integral|derivative|calculus|equation|theorem|algebra)\b/)) {
    return 'math';
  }
  if (combined.match(/\b(read|chapter|pages|article|excerpt|textbook|annotat)\b/)) {
    return 'reading';
  }
  return 'general';
}

// Fetch active courses from Google Classroom
export async function fetchLiveCourses(): Promise<Course[]> {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated with Google Classroom');

  const res = await fetch('https://classroom.googleapis.com/v1/courses?courseStates=ACTIVE', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Failed to fetch courses (HTTP ${res.status})`);
  }

  const data = await res.json();
  const rawCourses = data.courses || [];

  return rawCourses.map((c: any, index: number) => {
    const palette = ['#059669', '#2563EB', '#7C3AED', '#D97706', '#DB2777', '#0D9488'];
    return {
      id: c.id,
      name: c.name,
      section: c.section,
      room: c.room,
      descriptionHeading: c.descriptionHeading,
      alternateLink: c.alternateLink,
      courseState: c.courseState,
      accentColor: palette[index % palette.length],
      isLiveClassroom: true,
    };
  });
}

// Fetch coursework for a given course
export async function fetchCourseWork(courseId: string, courseName: string): Promise<Assignment[]> {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated with Google Classroom');

  const res = await fetch(`https://classroom.googleapis.com/v1/courses/${courseId}/courseWork`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Failed to fetch coursework (HTTP ${res.status})`);
  }

  const data = await res.json();
  const items = data.courseWork || [];

  return items.map((item: any) => {
    let dueDateStr: string | undefined;
    if (item.dueDate) {
      const year = item.dueDate.year;
      const month = String(item.dueDate.month).padStart(2, '0');
      const day = String(item.dueDate.day).padStart(2, '0');
      dueDateStr = `${year}-${month}-${day}`;
    }

    return {
      id: item.id,
      courseId,
      courseName,
      title: item.title,
      description: item.description || '',
      dueDate: dueDateStr,
      maxPoints: item.maxPoints,
      alternateLink: item.alternateLink,
      category: inferCategory(item.title, item.description),
      materials: (item.materials || []).map((m: any) => {
        if (m.driveFile) return { title: m.driveFile.driveFile?.title, link: m.driveFile.driveFile?.alternateLink };
        if (m.link) return { title: m.link.title || 'Attached Link', link: m.link.url };
        return { title: 'Attachment' };
      }),
    };
  });
}

// Fetch announcements for a course
export async function fetchAnnouncements(courseId: string, courseName: string): Promise<Announcement[]> {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated with Google Classroom');

  const res = await fetch(`https://classroom.googleapis.com/v1/courses/${courseId}/announcements`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    return [];
  }

  const data = await res.json();
  const items = data.announcements || [];

  return items.map((item: any) => ({
    id: item.id,
    courseId,
    courseName,
    text: item.text || '',
    updateTime: item.updateTime || new Date().toISOString(),
    alternateLink: item.alternateLink,
  }));
}
