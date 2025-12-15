import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';

// Set up pdfMake with fonts
pdfMake.vfs = pdfFonts.vfs;

const cleanMarkdown = (text) => {
  if (!text) return text;

  return text
    // Remove markdown headers (# ## ###)
    .replace(/^#+\s*/gm, '')
    // Remove bold/italic markers (* ** _ __)
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    // Remove strikethrough (~~)
    .replace(/~~(.*?)~~/g, '$1')
    // Remove code blocks (``` and `)
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`([^`]+)`/g, '$1')
    // Remove links [text](url) -> text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Clean up extra whitespace
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

export const generateConversationPDF = (messages, title) => {
  const docDefinition = {
    content: [
      {
        text: ` ${title}`,
        style: 'header',
        alignment: 'center',
        margin: [0, 0, 0, 20]
      },
      // {
      //   text: `Generated on ${new Date().toLocaleString()}`,
      //   style: 'subheader',
      //   alignment: 'center',
      //   margin: [0, 0, 0, 30]
      // }
    ],
    styles: {
      header: {
        fontSize: 18,
        bold: true,
        // color: '#333'
      },
      subheader: {
        fontSize: 12,
        // color: '#666'
      },
      userMessage: {
        fontSize: 12,
        // background: '#e3f2fd',
        margin: [0, 10, 0, 5],
        padding: 10
      },
      aiMessage: {
        fontSize: 12,
        // background: '#f5f5f5',
        margin: [0, 5, 0, 10],
        padding: 10
      },
      summary: {
        fontSize: 11,
        // background: '#e8f5e8',
        margin: [0, 5, 0, 5],
        padding: 8
      },
      actionSteps: {
        fontSize: 11,
        // background: '#e3f2fd',
        margin: [0, 5, 0, 5],
        padding: 8
      },
      disclaimer: {
        fontSize: 10,
        // background: '#ffebee',
        margin: [0, 5, 0, 5],
        padding: 8,
        italics: true
      }
    }
  };

  messages.forEach((msg) => {
    const isUser = msg.role === 'user';

    // Add main message (clean markdown)
    const messageText = cleanMarkdown(msg.text || '');
    if (messageText) {
      const label = isUser ? 'Your message:' : 'Answer:';
      
      docDefinition.content.push({
        text: `${label}\n${messageText}`,
        style: isUser ? 'userMessage' : 'aiMessage'
      });
    }

    // Add summary if exists (clean markdown)
    if (!isUser && msg.summary) {
      const cleanSummary = cleanMarkdown(msg.summary);
      if (cleanSummary) {
        docDefinition.content.push({
          text: `Summary: ${cleanSummary}`,
          style: 'summary'
        });
      }
    }

    // Add action steps if exist (clean markdown)
    if (!isUser && msg.actionSteps && msg.actionSteps.length > 0) {
      docDefinition.content.push({
        text: 'Action Steps:',
        style: 'actionSteps',
        bold: true
      });
      msg.actionSteps.forEach((step, idx) => {
        const cleanStep = cleanMarkdown(step);
        if (cleanStep) {
          docDefinition.content.push({
            text: `${idx + 1}. ${cleanStep}`,
            style: 'actionSteps',
            margin: [20, 0, 0, 0]
          });
        }
      });
    }

    // Add disclaimer if exists (clean markdown)
    if (!isUser && msg.disclaimer) {
      const cleanDisclaimer = cleanMarkdown(msg.disclaimer);
      if (cleanDisclaimer) {
        docDefinition.content.push({
          text: `Disclaimer: ${cleanDisclaimer}`,
          style: 'disclaimer'
        });
      }
    }

    // Add type if exists
    // if (!isUser && msg.type) {
    //   docDefinition.content.push({
    //     text: `Type: ${msg.type}`,
    //     style: 'summary',
    //     margin: [0, 0, 0, 10]
    //   });
    // }
  });

  return pdfMake.createPdf(docDefinition);
};
